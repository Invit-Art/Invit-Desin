const functions = require("firebase-functions");
const admin = require("firebase-admin");
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const { defineString } = require("firebase-functions/params");

// Definir parámetro de configuración (Reemplaza a functions.config)
const googleApiKey = defineString("GOOGLE_MAPS_API_KEY");

admin.initializeApp();

const app = express();

// Permitir CORS para que tu frontend pueda llamar a estas funciones
app.use(cors({ origin: true }));

// Endpoint: /api/search?q=NombreDelLugar&url=GoogleMapsUrl
app.get("/search", async (req, res) => {
    const query = req.query.q;
    const urlParam = req.query.url;

    if (!query && !urlParam) {
        return res.status(400).json({ error: "Missing query parameter 'q' or 'url'" });
    }

    const apiKey = googleApiKey.value();
    if (!apiKey) {
        return res.status(500).json({ error: "API Key not configured" });
    }

    try {
        let placeId = null;
        let finalQuery = query;

        console.log(`[SEARCH_DEBUG] START: q="${query || ""}", url="${urlParam || ""}"`);

        if (urlParam) {
            let targetUrl = urlParam;

            // 1. Resolver URL acortada (maps.app.goo.gl o goo.gl/maps)
            if (targetUrl.includes("goo.gl")) {
                console.log("[SEARCH_DEBUG] Short URL detected. Resolving redirects...");
                try {
                    const resolveRes = await axios.get(targetUrl, {
                        maxRedirects: 5,
                        timeout: 6000,
                        validateStatus: (status) => status < 400,
                        headers: {
                            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
                        }
                    });

                    // Capturar la URL final después de todas las redirecciones
                    targetUrl = resolveRes.request.res.responseUrl || resolveRes.config.url || targetUrl;
                    console.log("[SEARCH_DEBUG] Final resolved URL:", targetUrl);
                } catch (err) {
                    console.error("[SEARCH_DEBUG] URL resolution failed:", err.message);
                }
            }

            // 2. Extraer Place ID o CID (Coordenadas / IDs internos de Google)
            // Priorizamos el Place ID oficial si existe en la URL
            const placeIdMatch = targetUrl.match(/place_id=([^&]+)/) || targetUrl.match(/!1s([^!&]+)/);
            if (placeIdMatch) {
                const candidate = placeIdMatch[1].split("?")[0];
                // Los Place IDs suelen ser ChI... o cadenas largas con ":" (CID)
                if (candidate && (candidate.startsWith("ChI") || candidate.includes(":") || candidate.length > 20)) {
                    placeId = candidate;
                    console.log("[SEARCH_DEBUG] Extracted Place ID/CID:", placeId);
                }
            }

            // 3. Extraer Nombre del Lugar desde la URL (Especialmente para la Catedral)
            // Buscamos patrones como /place/Nombre+Del+Lugar/ o query=Nombre+Del+Lugar
            const urlNameMatch = targetUrl.match(/\/place\/([^\/?@]+)/) || targetUrl.match(/q=([^\/?&]+)/) || targetUrl.match(/query=([^\/?&]+)/);

            if (urlNameMatch) {
                const extractedName = decodeURIComponent(urlNameMatch[1].replace(/\+/g, " "));
                // Filtro para evitar que tome coordenadas como nombre
                if (extractedName && extractedName.length > 4 && !extractedName.match(/^-?\d+\.\d+,-?\d+\.\d+$/)) {
                    console.log("[SEARCH_DEBUG] Extracted Name from URL:", extractedName);
                    finalQuery = extractedName;
                }
            }
        }

        let place = null;

        // A. Intentar buscar por Place ID si se obtuvo de la URL
        if (placeId) {
            console.log("[SEARCH_DEBUG] Using Details API for Place ID:", placeId);
            const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,place_id,photos&key=${apiKey}&language=es`;
            const detailsRes = await axios.get(detailsUrl);
            if (detailsRes.data.status === "OK") {
                place = detailsRes.data.result;
                console.log("[SEARCH_DEBUG] Found via Details API:", place.name);
            } else {
                console.warn("[SEARCH_DEBUG] Details API search failed with status:", detailsRes.data.status);
            }
        }

        // B. Buscar por Texto (Fallback si no hay Place ID o si falló el Details)
        if (!place && finalQuery) {
            console.log("[SEARCH_DEBUG] Using Text Search for:", finalQuery);
            const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(finalQuery)}&key=${apiKey}&language=es`;
            const searchRes = await axios.get(searchUrl);
            if (searchRes.data.status === "OK" && searchRes.data.results.length > 0) {
                place = searchRes.data.results[0];
                console.log("[SEARCH_DEBUG] Found via Text Search:", place.name);
            }
        }

        if (!place) {
            console.error("[SEARCH_DEBUG] No result found in any API.");
            return res.status(404).json({ error: "Lugar no encontrado" });
        }

        // 4. Construir respuesta final
        const result = {
            name: place.name,
            address: place.formatted_address,
            place_id: place.place_id,
            photoUrl: null,
            mapUrl: urlParam || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}&query_place_id=${place.place_id}`
        };

        if (place.photos && place.photos.length > 0) {
            const photoRef = place.photos[0].photo_reference;
            result.photoUrl = `/api/photo?ref=${photoRef}`;
        }

        res.json(result);

    } catch (error) {
        console.error("[SEARCH_DEBUG] FATAL Error:", error.message);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Endpoint: /api/photo?ref=PhotoReference
app.get("/photo", async (req, res) => {
    const photoReference = req.query.ref;
    if (!photoReference) {
        return res.status(400).send("Missing 'ref' parameter");
    }

    const apiKey = googleApiKey.value();
    if (!apiKey) {
        return res.status(500).send("API Key not configured");
    }

    try {
        // Solicitar la imagen a Google
        // maxwidth=800 para una buena resolución sin ser gigante
        const googlePhotoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoReference}&key=${apiKey}`;

        const response = await axios({
            method: "get",
            url: googlePhotoUrl,
            responseType: "stream"
        });

        // Configurar headers de cache para eficiencia
        res.set("Cache-Control", "public, max-age=86400"); // Cache 24 horas
        res.set("Content-Type", response.headers["content-type"]);

        // Pipe (redirigir el flujo de datos) de Google al cliente
        response.data.pipe(res);

    } catch (error) {
        console.error("Error fetching photo:", error.message);
        res.status(500).send("Error fetching photo");
    }
});

// Exponer la app Express como una Cloud Function llamada "api"
exports.api = functions.https.onRequest(app);

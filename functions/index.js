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
        let coords = null;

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

            // 2. Extraer Coordenadas (Crucial para precisión)
            // Patrones: @lat,lng o !3dLAT!4dLNG
            const coordsMatch = targetUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || targetUrl.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
            if (coordsMatch) {
                coords = { lat: coordsMatch[1], lng: coordsMatch[2] };
                console.log(`[SEARCH_DEBUG] Extracted Coords: ${coords.lat}, ${coords.lng}`);
            }

            // 3. Extraer Place ID or CID (Priorizamos IDs de Google)
            const idMatch = targetUrl.match(/place_id=([^&!/]+)/) || targetUrl.match(/!1s([^!&/]+)/) || targetUrl.match(/cid=([^&!/]+)/);
            if (idMatch) {
                placeId = idMatch[1];
                console.log("[SEARCH_DEBUG] Extracted ID candidate from URL:", placeId);
            }

            // 4. Extraer Nombre del Lugar desde la URL (Suele ser más preciso que el texto libre)
            const urlNameMatch = targetUrl.match(/\/place\/([^\/?@!]+)/) || targetUrl.match(/\/search\/([^\/?@!]+)/) || targetUrl.match(/[?&]q=([^\/?&!]+)/);

            if (urlNameMatch) {
                const extractedName = decodeURIComponent(urlNameMatch[1].replace(/\+/g, " "));
                // Filtro para evitar coordenadas o strings muy cortos
                if (extractedName && extractedName.length > 3 && !extractedName.match(/^-?\d+\.\d+,-?\d+\.\d+$/)) {
                    console.log("[SEARCH_DEBUG] Extracted Name from URL:", extractedName);
                    finalQuery = extractedName;
                }
            }
        }

        let place = null;

        // A. Intentar por Place ID (si es formato ChI...)
        if (placeId && placeId.startsWith("ChI")) {
            console.log("[SEARCH_DEBUG] Using Details API for Place ID:", placeId);
            const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,place_id,photos,geometry&key=${apiKey}&language=es`;
            const detailsRes = await axios.get(detailsUrl);
            if (detailsRes.data.status === "OK") {
                place = detailsRes.data.result;
            }
        }

        // B. Intentar por CID (si el ID contiene ':' o es un CID directo)
        if (!place && placeId && (placeId.includes(":") || placeId.match(/^\d+$/) || placeId.startsWith("0x"))) {
            let cid = placeId;
            if (placeId.includes(":")) {
                cid = placeId.split(":")[1]; // Parte después del : suele ser el CID hex
            }

            // Convertir hex a decimal si es necesario (Google API prefiere decimal para CID en queries)
            if (cid.startsWith("0x")) {
                try {
                    cid = BigInt(cid).toString();
                } catch (e) {
                    console.warn("[SEARCH_DEBUG] Could not convert hex CID to decimal:", cid);
                }
            }

            console.log("[SEARCH_DEBUG] Trying Find Place by CID:", cid);
            const findUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=cid:${cid}&inputtype=textquery&fields=name,formatted_address,place_id,photos,geometry&key=${apiKey}&language=es`;
            const findRes = await axios.get(findUrl);
            if (findRes.data.status === "OK" && findRes.data.candidates.length > 0) {
                place = findRes.data.candidates[0];
                console.log("[SEARCH_DEBUG] Found via CID Search:", place.name);
            }
        }

        // C. Buscar por Texto (con Sesgo de Ubicación si tenemos coordenadas)
        if (!place && finalQuery) {
            console.log("[SEARCH_DEBUG] Using Text Search for:", finalQuery);
            let searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(finalQuery)}&key=${apiKey}&language=es`;
            
            if (coords) {
                // Si tenemos coordenadas, sesgamos fuertemente la búsqueda a ese punto
                searchUrl += `&location=${coords.lat},${coords.lng}&radius=500`; // 500m de radio
            }

            const searchRes = await axios.get(searchUrl);
            if (searchRes.data.status === "OK" && searchRes.data.results.length > 0) {
                // Si tenemos coordenadas, intentamos encontrar el resultado más cercano (por si el nombre es común)
                if (coords) {
                    place = searchRes.data.results[0]; // Por ahora el primero, Google suele ordenar por relevancia/distancia
                } else {
                    place = searchRes.data.results[0];
                }
                console.log("[SEARCH_DEBUG] Found via Text Search:", place.name);
            }
        }

        if (!place) {
            console.error("[SEARCH_DEBUG] No result found in any API.");
            return res.status(404).json({ error: "Lugar no encontrado" });
        }

        // 5. Construir respuesta final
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

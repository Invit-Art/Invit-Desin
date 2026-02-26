const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const inputDir = path.resolve(__dirname, "src/assets/media/Bautizo/HPBirthday"); // carpeta con tus PNG/JPG
const outputDir = inputDir; // puedes cambiarla si quieres guardar en otra carpeta

// Verifica que la carpeta exista
if (!fs.existsSync(inputDir)) {
  console.error("❌ La carpeta no existe:", inputDir);
  process.exit(1);
}

const files = fs.readdirSync(inputDir);

files.forEach(file => {
  if (file.endsWith(".png") || file.endsWith(".jpg")) {
    const inputPath = path.join(inputDir, file);
    const baseName = path.parse(file).name;
    const outputWebp = path.join(outputDir, `${baseName}.webp`);

    sharp(inputPath)
      .webp({ quality: 85 }) // calidad ajustable
      .toFile(outputWebp)
      .then(() => console.log("✅ Convertido a WebP:", outputWebp))
      .catch(err => console.error("Error WebP:", err));
  }
});

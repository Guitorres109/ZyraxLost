const multer = require("multer");
const path = require("path");
const fs = require("fs");

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, "-");
}


const storage = multer.diskStorage({
  destination(req, file, cb) {
    console.log(file)
    console.log(req.uploadFolder)
    // Pasta definida na rota
    const folder = req.uploadFolder || "geral";

    const uploadDir = path.join(process.cwd(), "uploads", folder);

    // Cria a pasta caso não exista
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },

  filename(req, file, cb) {

    const nome =
      req.body.titulo
      req.body.pessoa_perdeu ||
      "arquivo";

    const nomeArquivo =
      `${slugify(nome)}-${Date.now()}${path.extname(file.originalname)}`;

    cb(null, nomeArquivo);
  },
});

const upload = multer({ storage });

function deleteImage(filename) {
  if (!filename) return;
  console.log(filename)

  // Não remove imagens padrão
  if (filename.includes("default.svg")) {
    console.log("Não é possível deletar uma imagem padrão.");
    return;
  }

  const filePath = path.join(process.cwd(), "uploads", filename);
  console.log(filePath)


  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  } else {
    console.error(`Arquivo ${filePath} não encontrado.`);
  }
}

// Middleware para definir a pasta de upload
function setUploadFolder(folder) {
  return (req, res, next) => {
    req.uploadFolder = folder;
    next();
  };
}

module.exports = {
  upload,
  deleteImage,
  setUploadFolder,
};
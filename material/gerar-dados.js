// Escreve material/perfis.json a partir dos arquivos em perfis/.
// Existe porque o gerador do PowerPoint é em Python e o conteúdo é em
// JavaScript: o JSON é a ponte, e o conteúdo continua num lugar só.
const fs = require("fs");
const path = require("path");
fs.writeFileSync(
  path.join(__dirname, "perfis.json"),
  JSON.stringify(require("./perfis"), null, 1)
);
console.log("perfis.json escrito");

const fs = require('fs');
const path = require('path');
const cron = require('node-cron');

const DATABASE = path.join(__dirname, '../../database.db');
const BACKUP_DIR = path.join(__dirname, '../../backup');

function garantirPasta() {
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }
}

function nomeArquivo() {
    const agora = new Date();

    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');

    const hora = String(agora.getHours()).padStart(2, '0');
    const minuto = String(agora.getMinutes()).padStart(2, '0');
    const segundo = String(agora.getSeconds()).padStart(2, '0');

    return `backup-${ano}-${mes}-${dia}_${hora}-${minuto}-${segundo}.db`;
}

function listarBackups() {
    try {
        garantirPasta();

        const arquivos = fs.readdirSync(BACKUP_DIR)
            .filter(nome => nome.endsWith(".db"))
            .map(nome => {
                const caminho = path.join(BACKUP_DIR, nome);
                const stats = fs.statSync(caminho);

                return {
                    nome,
                    data: stats.mtime.toISOString()
                };
            })
            .sort((a, b) =>
                new Date(b.data) - new Date(a.data)
            );

        return {
            backups: arquivos
        };

    } catch (e) {
        console.error("Erro ao listar backups:", e);

        return {
            backups: []
        };
    }
}

function criarBackup() {

    try {

        garantirPasta();

        const destino = path.join(
            BACKUP_DIR,
            nomeArquivo()
        );

        fs.copyFileSync(DATABASE, destino);

        console.log('✔ Backup criado:', destino);

        limparBackups();

    } catch (err) {
        console.error('Erro ao criar backup:', err);
    }

}

function limparBackups() {

    const MAX_BACKUPS = 10;

    const arquivos = fs.readdirSync(BACKUP_DIR)
        .filter(a => a.endsWith('.db'))
        .map(nome => ({
            nome,
            data: fs.statSync(path.join(BACKUP_DIR, nome)).mtime.getTime()
        }))
        .sort((a, b) => b.data - a.data); // mais novos primeiro


    if (arquivos.length <= MAX_BACKUPS) {
        return;
    }


    const remover = arquivos.slice(MAX_BACKUPS);


    remover.forEach(arquivo => {

        const caminho = path.join(
            BACKUP_DIR,
            arquivo.nome
        );

        fs.unlinkSync(caminho);

        console.log('🗑 Backup removido:', arquivo.nome);

    });

}

function iniciarBackupAutomatico() {

    // Todos os dias às 03:00
    cron.schedule('0 3 * * *', () => {

        console.log('Iniciando backup automático...');

        criarBackup();

    });

}

module.exports = {
    listarBackups,
    criarBackup,
    iniciarBackupAutomatico
};
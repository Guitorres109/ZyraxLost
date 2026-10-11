import { useEffect, useState } from "react";

import "../../style/Pages/Painel_de_controle.css";

import { api } from "../../services/api";

function Painel_de_controle() {
    const [logs, setLogs] = useState([]);

    const [backups, setBackups] = useState([]);

    const [loading, setLoading] = useState(true);
    const [backupsLoading, setBackupsLoading] = useState(true);

    const [erro, setErro] = useState(null);
    const [backupsErro, setBackupsErro] = useState(null);

    const [backupLoading, setBackupLoading] = useState(false);
    const [backupMensagem, setBackupMensagem] = useState(null);
    const [backupErro, setBackupErro] = useState(null);


    /* =========================
       LOGS
    ========================= */

    async function carregarLogs() {
        try {
            setLoading(true);
            setErro(null);

            const resposta = await api("GET", "/logs");

            const listaLogs = Array.isArray(resposta?.logs)
                ? resposta.logs
                : [];

            setLogs(listaLogs);

        } catch (err) {
            console.error("Erro ao carregar logs:", err);

            setErro("Não foi possível carregar os logs.");
            setLogs([]);

        } finally {
            setLoading(false);
        }
    }


    /* =========================
       BACKUPS
    ========================= */

    async function carregarBackups() {
        try {
            setBackupsLoading(true);
            setBackupsErro(null);

            const resposta = await api("GET", "/backups");

            const listaBackups = Array.isArray(resposta?.backups)
                ? resposta.backups
                : [];

            setBackups(listaBackups);

        } catch (err) {
            console.error("Erro ao carregar backups:", err);

            setBackupsErro(
                "Não foi possível carregar os backups."
            );

            setBackups([]);

        } finally {
            setBackupsLoading(false);
        }
    }


    /* =========================
       CRIAR BACKUP
    ========================= */

    async function realizarBackup() {
        try {

            const confirmado = window.confirm(
                `Tem certeza que deseja criar um novo backup?`
            );

            if (!confirmado) {
                return;
            }
            setBackupLoading(true);

            setBackupMensagem(null);
            setBackupErro(null);

            const resposta = await api("POST", "/backup");

            setBackupMensagem(
                resposta?.mensagem ||
                "Backup criado com sucesso."
            );

            // Atualiza os backups
            await carregarBackups();

            // Atualiza os logs
            await carregarLogs();

        } catch (err) {
            console.error("Erro ao realizar backup:", err);

            setBackupErro(
                err?.response?.data?.erro ||
                err?.message ||
                "Não foi possível realizar o backup."
            );

        } finally {
            setBackupLoading(false);
        }
    }


    useEffect(() => {
        carregarLogs();
        carregarBackups();
    }, []);


    /* =========================
       FORMATAÇÕES
    ========================= */

    function formatarData(data) {
        if (!data) return "--";

        const dataObj = new Date(data.replace(" ", "T"));

        if (Number.isNaN(dataObj.getTime())) {
            return data;
        }

        return dataObj.toLocaleString("pt-BR");
    }


    function formatarDados(dados) {
        if (!dados) return "";

        if (typeof dados === "object") {
            return JSON.stringify(dados, null, 2);
        }

        try {
            return JSON.stringify(
                JSON.parse(dados),
                null,
                2
            );
        } catch {
            return String(dados);
        }
    }


    function classeNivel(nivel) {
        switch (nivel?.toLowerCase()) {
            case "error":
                return "log-error";

            case "warn":
            case "warning":
                return "log-warn";

            case "debug":
                return "log-debug";

            case "info":
            default:
                return "log-info";
        }
    }


    return (
        <main className="painel-controle">

            {/* =========================
                BACKUP
            ========================= */}

            <section className="backup-container">

                <div className="backup-content">

                    <div className="backup-icon">
                        <i className="bi bi-database-fill-up"></i>
                    </div>

                    <div className="backup-info">

                        <h2>
                            Backup do sistema
                        </h2>

                        <p>
                            Crie uma cópia de segurança dos dados do sistema.
                        </p>

                    </div>

                    <button
                        className="btn-backup"
                        onClick={realizarBackup}
                        disabled={backupLoading}
                    >
                        {backupLoading ? (
                            <>
                                <i className="bi bi-arrow-repeat backup-spinner"></i>
                                Criando backup...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-database-up"></i>
                                Criar backup
                            </>
                        )}
                    </button>

                </div>


                {backupMensagem && (
                    <div className="backup-alert backup-success">

                        <i className="bi bi-check-circle-fill"></i>

                        <span>
                            {backupMensagem}
                        </span>

                    </div>
                )}


                {backupErro && (
                    <div className="backup-alert backup-error">

                        <i className="bi bi-exclamation-triangle-fill"></i>

                        <span>
                            {backupErro}
                        </span>

                    </div>
                )}

                <div className="backups-list-header">

                    <div className="backups-title">

                        <i className="bi bi-archive-fill"></i>

                        <span>
                            Backups disponíveis
                        </span>

                    </div>

                    <span className="backups-count">
                        {backups.length} backups
                    </span>

                </div>


                <div className="backups-list">

                    {backupsLoading && (
                        <div className="backups-message">
                            Carregando backups...
                        </div>
                    )}


                    {!backupsLoading && backupsErro && (
                        <div className="backups-message backups-error">
                            {backupsErro}
                        </div>
                    )}


                    {!backupsLoading &&
                        !backupsErro &&
                        backups.length === 0 && (
                            <div className="backups-message">
                                Nenhum backup encontrado.
                            </div>
                        )}


                    {!backupsLoading &&
                        !backupsErro &&
                        backups.map((backup) => (
                            <div
                                className="backup-item"
                                key={backup.nome}
                            >

                                <div className="backup-file-icon">
                                    <i className="bi bi-database"></i>
                                </div>


                                <div className="backup-file-info">

                                    <span className="backup-file-name">
                                        {backup.nome}
                                    </span>

                                    <span className="backup-file-date">
                                        <i className="bi bi-calendar3"></i>

                                        {formatarData(backup.data)}
                                    </span>

                                </div>

                            </div>
                        ))}

                </div>

            </section>


            {/* =========================
                LOGS
            ========================= */}

            <section className="logs-container">

                <div className="logs-header">

                    <span className="terminal-status"></span>

                    <span>
                        Monitoramento do Servidor
                    </span>

                    <span className="logs-count">
                        {logs.length} registros
                    </span>

                </div>

                <div className="logs-terminal-container">

                    <div className="logs-terminal">

                        {loading && (
                            <div className="logs-message">
                                Carregando logs...
                            </div>
                        )}


                        {!loading && erro && (
                            <div className="logs-message error-message">
                                {erro}
                            </div>
                        )}


                        {!loading &&
                            !erro &&
                            logs.length === 0 && (
                                <div className="logs-message">
                                    Nenhum log encontrado.
                                </div>
                            )}


                        {!loading &&
                            !erro &&
                            logs.map((log) => (
                                <div
                                    className={`log-item ${classeNivel(log.nivel)}`}
                                    key={`${log.id}-${log.criado_em}`}
                                >

                                    <span className="log-date">
                                        [{formatarData(log.criado_em)}]
                                    </span>

                                    <span className="log-level">
                                        {log.nivel?.toUpperCase()}
                                    </span>

                                    <span className="log-message">
                                        {log.mensagem}
                                    </span>


                                    {log.dados && (
                                        <pre className="log-data">
                                            {formatarDados(log.dados)}
                                        </pre>
                                    )}

                                </div>
                            ))}

                    </div>
                </div>



            </section>

        </main>
    );
}

export default Painel_de_controle;
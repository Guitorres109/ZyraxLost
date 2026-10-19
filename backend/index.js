import "dotenv/config";

import express from "express";
import http from "http";
import { iniciarWebSocket } from "./src/websocket/websocketServer.js";
import cors from "cors";
import path from "path";
import helmet from "helmet";
import { fileURLToPath } from "url";
import cookieParser from 'cookie-parser';

import pinoHttp from "pino-http";
import logger from "./src/utils/logger.js";

import backup from "./src/services/backupService.js";
import database from "./src/database/sqlite.js";
import routes from "./src/routes/routes.js";
import authRoute from "./src/routes/authRoutes.js";


// ======================================================
// LIMPAR TERMINAL
// ======================================================

console.clear();


// ======================================================
// CONFIGURAÇÕES DO ES MODULES
// ======================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// ======================================================
// CONFIGURAÇÕES
// ======================================================

const app = express();

app.use(cookieParser());

const PORT = process.env.PORT || 3000;

const FRONTEND_URL =
    process.env.FRONTEND_URL || "http://localhost:5173";

const { ready } = database;


// ======================================================
// BACKUP
// ======================================================

backup.iniciarBackupAutomatico();


// ======================================================
// MIDDLEWARES
// ======================================================

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://10.106.208.27:5173",
    "http://10.106.208.38:5173",
    "http://10.0.2.15:5173",
    "http://10.106.208.27:5174",
    "http://10.0.2.15:5174",
    "http://192.168.15.123:5173",
    "http://192.168.15.123:5174",
    "http://192.168.56.1:5174"
];

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error(`Origem não permitida pelo CORS: ${origin}`));
            }
        },
        credentials: true,
    })
);

app.use(
    helmet({
        crossOriginResourcePolicy: {
            policy: "cross-origin",
        },
    })
);

app.use(express.json());


// ======================================================
// PINO HTTP
// ======================================================

app.use(
    pinoHttp({
        logger,

        autoLogging: false,

        serializers: {
            req: () => undefined,
            res: () => undefined,
        },
    })
);


// ======================================================
// FILTRO DE USER-AGENT
// ======================================================

app.use((req, res, next) => {

    const ua = req.get("User-Agent") || "";

    if (
        ua.includes("curl") ||
        ua.includes("python-requests")
    ) {

        req.log.warn(
            {
                userAgent: ua,
                ip: req.ip,
            },
            "Acesso bloqueado por firewall"
        );

        return res.status(403).json({
            error: "Acesso bloqueado por firewall",
        });
    }

    next();
});


// ======================================================
// BANCO DE DADOS
// ======================================================

ready
    .then(() => {

        logger.info("Banco de dados inicializado");


        // ==================================================
        // ROTA PRINCIPAL
        // ==================================================

        app.get("/", (req, res) => {

            res.sendFile(
                path.join(
                    __dirname,
                    "src/pages/api.html"
                )
            );

        });


        // ==================================================
        // VERIFICAÇÃO DO SERVIDOR
        // ==================================================

        app.get("/api/verificar", (req, res) => {

            req.log.info(
                "Verificação de servidor realizada"
            );

            res.json({
                status: "success",
                message: "Servidor está online e respondendo!",
            });

        });


        // ==================================================
        // ROTAS DA API
        // ==================================================

        app.use("/api", routes);
        app.use("/api/auth", authRoute)


        // ==================================================
        // UPLOADS
        // ==================================================

        const uploadsPath = path.join(
            __dirname,
            "uploads"
        );

        app.use(
            "/api/uploads",
            express.static(uploadsPath)
        );


        // ==================================================
        // INICIAR SERVIDOR HTTP
        // ==================================================

        const server = http.createServer(app);
        iniciarWebSocket(server);

        server.listen(PORT, () => {

            logger.info(
                `Servidor HTTP + WebSocket iniciado na porta ${PORT}`
            );

        });


    })
    .catch((err) => {

        logger.error(
            {
                err,
            },
            "Erro ao inicializar banco de dados"
        );

        process.exit(1);

    });
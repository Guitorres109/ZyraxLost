const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const auth = require('../middlewares/auth');
const logger = require('../utils/logger');
const { logInfo, logWarn, logError, logDebug } = require('../utils/logger');
const Usuario = require('../models/usuario');
const Sessao = require('../models/sessao');

const { limiter, loginLimiter } = require('../utils/limiters')

const authRoute = express.Router();

authRoute.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      logWarn('Tentativa de Login sem email ou sem senha');

      return res.status(400).json({
        erro: 'E-mail e senha são obrigatórios'
      });
    }

    const usuario = await Usuario.findByEmail(email);

    if (!usuario) {
      logWarn('Tentativa de Login com credenciais inválidas');

      return res.status(401).json({
        erro: 'Credenciais inválidas'
      });
    }

    if (usuario.ativo === 0) {
      logWarn(
        `Tentativa de Login do usuario inativo ${usuario.nome}`
      );

      return res.status(400).json({
        erro: 'Este usuário está inativo'
      });
    }

    const ok = await Usuario.verificarSenha(
      senha,
      usuario.senha
    );

    if (!ok) {
      logWarn(
        `Tentativa de Login com credenciais inválidas. ID: ${usuario.id}`
      );

      return res.status(401).json({
        erro: 'Credenciais inválidas'
      });
    }

    // =====================================================
    // 1. GERA O JWT
    // =====================================================

    const token = jwt.sign(
      {
        id: usuario.id,
        nome: usuario.nome,
        perfil: usuario.perfil,
        username: usuario.username
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '8h',
        issuer: 'zyrax-lost',
        audience: 'zyrax-lost-api'
      }
    );

    // =====================================================
    // 2. CRIA O ID DA SESSÃO
    // =====================================================

    const sessaoId = crypto.randomBytes(32).toString('hex');

    // =====================================================
    // 3. DEFINE QUANDO A SESSÃO VAI EXPIRAR
    // =====================================================

    const expiraEm = new Date(
      Date.now() + 8 * 60 * 60 * 1000
    );

    // =====================================================
    // 4. SALVA A SESSÃO NO BANCO
    // =====================================================

    await Sessao.criar({
      id: sessaoId,
      usuarioId: usuario.id,
      token,
      expiraEm
    });

    // =====================================================
    // 5. ENVIA SOMENTE O ID DA SESSÃO PARA O NAVEGADOR
    // =====================================================

    res.cookie('sessaoId', sessaoId, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000
  });

    // =====================================================
    // 6. REGISTRA O LOGIN
    // =====================================================

    logInfo(
      `${usuario.nome} fez login no sistema`
    );

    // =====================================================
    // 7. NÃO DEVOLVE O TOKEN
    // =====================================================

    return res.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        foto: usuario.foto
      }
    });


  } catch (e) {

    console.error(e)

    logError(
      'Erro no Login'
    );

    return res.status(500).json({
      erro: 'Erro ao fazer Login'
    });
  }
});

authRoute.post('/login/adm', loginLimiter, async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      logWarn('Tentativa de Login sem email ou sem senha');

      return res.status(400).json({
        erro: 'E-mail e senha são obrigatórios'
      });
    }

    const usuario = await Usuario.findByEmail(email);

    if (!usuario) {
      logWarn('Tentativa de Login com credenciais inválidas');

      return res.status(401).json({
        erro: 'Credenciais inválidas'
      });
    }

    if (usuario.ativo === 0) {
      logWarn(
        `Tentativa de Login do usuario inativo ${usuario.nome}`
      );

      return res.status(400).json({
        erro: 'Este usuário está inativo'
      });
    }

    if (usuario.perfil != "Administrador") {
      logWarn(
        `Tentativa de Login do usuario do sistema ${usuario.nome}`
      );

      return res.status(401).json({
        erro: 'Este usuario não tem acesso a esta area'
      });
    }

    const ok = await Usuario.verificarSenha(
      senha,
      usuario.senha
    );

    if (!ok) {
      logWarn(
        `Tentativa de Login com credenciais inválidas. ID: ${usuario.id}`
      );

      return res.status(401).json({
        erro: 'Credenciais inválidas'
      });
    }

    // =====================================================
    // 1. GERA O JWT
    // =====================================================

    const token = jwt.sign(
      {
        id: usuario.id,
        nome: usuario.nome,
        perfil: usuario.perfil,
        username: usuario.username
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '8h',
        issuer: 'zyrax-lost',
        audience: 'zyrax-lost-api'
      }
    );

    // =====================================================
    // 2. CRIA O ID DA SESSÃO
    // =====================================================

    const sessaoId = crypto.randomBytes(32).toString('hex');

    // =====================================================
    // 3. DEFINE QUANDO A SESSÃO VAI EXPIRAR
    // =====================================================

    const expiraEm = new Date(
      Date.now() + 8 * 60 * 60 * 1000
    );

    // =====================================================
    // 4. SALVA A SESSÃO NO BANCO
    // =====================================================

    await Sessao.criar({
      id: sessaoId,
      usuarioId: usuario.id,
      token,
      expiraEm
    });

    // =====================================================
    // 5. ENVIA SOMENTE O ID DA SESSÃO PARA O NAVEGADOR
    // =====================================================

    res.cookie('sessaoId', sessaoId, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000
  });

    // =====================================================
    // 6. REGISTRA O LOGIN
    // =====================================================

    // logInfo(
    //   `${usuario.nome} fez login no sistema`
    // );

    // =====================================================
    // 7. NÃO DEVOLVE O TOKEN
    // =====================================================

    return res.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        foto: usuario.foto
      }
    });


  } catch (e) {

    console.error(e)

    logError(
      'Erro no Login'
    );

    return res.status(500).json({
      erro: 'Erro ao fazer Login'
    });
  }
});

authRoute.get('/verify', async (req, res) => {
  try {
    console.log(req)
    const sessaoId = req.cookies?.sessaoId;
    console.log(sessaoId)

    if (!sessaoId) {
      return res.status(401).json({
        autenticado: false
      });
    }

    const sessao = await Sessao.buscarPorId(sessaoId);

    if (!sessao) {
      return res.status(401).json({
        autenticado: false
      });
    }

    if (new Date(sessao.expiraEm) <= new Date()) {
      await Sessao.deletar(sessaoId);

      res.clearCookie('sessaoId', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/'
      });

      return res.status(401).json({
        autenticado: false
      });
    }

    return res.json({
      autenticado: true
    });

  } catch (error) {
    logError(
      'Erro ao verificar sessão'
    );
    console.error(error)

    return res.status(500).json({
      erro: 'Erro ao verificar sessão'
    });
  }
});


authRoute.post("/logout", async (req, res) => {
    try {
        const sessaoId = req.cookies?.sessaoId;

        if (sessaoId) {
            await Sessao.excluir(sessaoId);
        }

        res.clearCookie("sessaoId", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
        });

        return res.status(200).json({
            mensagem: "Logout realizado com sucesso",
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao realizar logout",
        });
    }
});
authRoute.get("/me", limiter, auth, (req, res) => {
    return res.status(200).json(req.usuario);
});

module.exports = authRoute
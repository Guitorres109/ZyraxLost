const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const auth = require('../middlewares/auth');
const { logInfo, logWarn, logError } = require('../utils/logger');

const Usuario = require('../models/usuario');
const Sessao = require('../models/sessao');

const { limiter, loginLimiter } = require('../utils/limiters');
const authAdm = require('../middlewares/authAdm');
const authAny = require('../middlewares/authAny');

const authRoute = express.Router();

const COOKIE_USUARIO = 'sessaoUsuario';
const COOKIE_ADM = 'sessaoAdm';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000
};

const COOKIE_CLEAR_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/'
};



// =====================================================
// LOGIN - USUÁRIO NORMAL
// =====================================================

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
    // GERA JWT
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
    // CRIA ID DA SESSÃO
    // =====================================================

    const sessaoId = crypto.randomBytes(32).toString('hex');

    const expiraEm = new Date(
      Date.now() + 8 * 60 * 60 * 1000
    );

    // =====================================================
    // SALVA SESSÃO
    // =====================================================

    await Sessao.criar({
      id: sessaoId,
      usuarioId: usuario.id,
      token,
      expiraEm
    });

    // =====================================================
    // GARANTE QUE NÃO EXISTE COOKIE ADM NESTE SISTEMA
    // =====================================================

    res.clearCookie(COOKIE_ADM, COOKIE_OPTIONS, COOKIE_CLEAR_OPTIONS);

    // =====================================================
    // CRIA COOKIE DO USUÁRIO
    // =====================================================

    res.cookie(
      COOKIE_USUARIO,
      sessaoId,
      COOKIE_OPTIONS
    );

    logInfo(
      `${usuario.nome} fez login no sistema`
    );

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

    console.error(e);

    logError('Erro no Login');

    return res.status(500).json({
      erro: 'Erro ao fazer Login'
    });
  }
});


// =====================================================
// LOGIN - ADMINISTRAÇÃO
// =====================================================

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

    // =====================================================
    // SOMENTE ADMINISTRADOR
    // =====================================================

    if (usuario.perfil !== 'Administrador') {

      logWarn(
        `Tentativa de acesso ADM pelo usuario ${usuario.nome}`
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
    // GERA JWT
    // =====================================================

    const token = jwt.sign(
      {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '8h',
        issuer: 'zyrax-lost',
        audience: 'zyrax-lost-api'
      }
    );

    // =====================================================
    // CRIA ID DA SESSÃO
    // =====================================================

    const sessaoId = crypto.randomBytes(32).toString('hex');

    const expiraEm = new Date(
      Date.now() + 8 * 60 * 60 * 1000
    );

    // =====================================================
    // SALVA SESSÃO
    // =====================================================

    await Sessao.criar({
      id: sessaoId,
      usuarioId: usuario.id,
      token,
      expiraEm
    });

    // =====================================================
    // GARANTE QUE NÃO EXISTE COOKIE DE USUÁRIO NESTE SISTEMA
    // =====================================================

    res.clearCookie(COOKIE_USUARIO, COOKIE_OPTIONS,   COOKIE_CLEAR_OPTIONS
);

    // =====================================================
    // CRIA COOKIE ADM
    // =====================================================

    res.cookie(
      COOKIE_ADM,
      sessaoId,
      COOKIE_OPTIONS
    );

    logInfo(
      `${usuario.nome} fez login no sistema de Administração`
    );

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

    console.error(e);

    logError('Erro no Login ADM');

    return res.status(500).json({
      erro: 'Erro ao fazer Login'
    });
  }
});


// =====================================================
// VERIFY - USUÁRIO NORMAL
// =====================================================

authRoute.get('/verify', async (req, res) => {
  try {

    // SOMENTE sessão do usuário
    const sessaoId = req.cookies?.[COOKIE_USUARIO];

    if (!sessaoId) {
      return res.status(401).json({
        autenticado: false
      });
    }

    const sessao = await Sessao.buscarPorId(sessaoId);

    if (!sessao) {

      res.clearCookie(
        COOKIE_USUARIO,
        COOKIE_OPTIONS,
        COOKIE_CLEAR_OPTIONS

      );

      return res.status(401).json({
        autenticado: false
      });
    }

    if (new Date(sessao.expiraEm) <= new Date()) {

      await Sessao.excluir(sessaoId);

      res.clearCookie(
        COOKIE_USUARIO,
        COOKIE_OPTIONS,
        COOKIE_CLEAR_OPTIONS

      );

      return res.status(401).json({
        autenticado: false
      });
    }

    return res.json({
      autenticado: true
    });

  } catch (error) {

    logError('Erro ao verificar sessão');

    console.error(error);

    return res.status(500).json({
      erro: 'Erro ao verificar sessão'
    });
  }
});


// =====================================================
// VERIFY - ADMIN
// =====================================================

authRoute.get('/verify/adm', async (req, res) => {
  try {

    // SOMENTE sessão ADM
    const sessaoId = req.cookies?.[COOKIE_ADM];

    if (!sessaoId) {
      return res.status(401).json({
        autenticado: false
      });
    }

    const sessao = await Sessao.buscarPorId(sessaoId);

    if (!sessao) {

      res.clearCookie(
        COOKIE_ADM,
        COOKIE_OPTIONS,
        COOKIE_CLEAR_OPTIONS

      );

      return res.status(401).json({
        autenticado: false
      });
    }

    if (new Date(sessao.expiraEm) <= new Date()) {

      await Sessao.excluir(sessaoId);

      res.clearCookie(
        COOKIE_ADM,
        COOKIE_OPTIONS,
        COOKIE_CLEAR_OPTIONS

      );

      return res.status(401).json({
        autenticado: false
      });
    }

    return res.json({
      autenticado: true
    });

  } catch (error) {

    logError('Erro ao verificar sessão ADM');

    console.error(error);

    return res.status(500).json({
      erro: 'Erro ao verificar sessão'
    });
  }
});


// =====================================================
// LOGOUT - USUÁRIO NORMAL
// =====================================================

authRoute.post('/logout', async (req, res) => {
  try {

    const sessaoId = req.cookies?.[COOKIE_USUARIO];

    if (sessaoId) {
      await Sessao.excluir(sessaoId);
    }

    res.clearCookie(
      COOKIE_USUARIO,
      COOKIE_OPTIONS,
      COOKIE_CLEAR_OPTIONS

    );

    return res.status(200).json({
      mensagem: 'Logout realizado com sucesso'
    });

  } catch (erro) {

    console.error(erro);

    return res.status(500).json({
      erro: 'Erro ao realizar logout'
    });
  }
});


// =====================================================
// LOGOUT - ADMIN
// =====================================================

authRoute.post('/logout/adm', async (req, res) => {
  try {

    const sessaoId = req.cookies?.[COOKIE_ADM];

    if (sessaoId) {
      await Sessao.excluir(sessaoId);
    }

    res.clearCookie(
      COOKIE_ADM,
      COOKIE_OPTIONS,
      COOKIE_CLEAR_OPTIONS

    );

    return res.status(200).json({
      mensagem: 'Logout realizado com sucesso'
    });

  } catch (erro) {

    console.error(erro);

    return res.status(500).json({
      erro: 'Erro ao realizar logout'
    });
  }
});


// =====================================================
// ME - USUÁRIO NORMAL
// =====================================================

authRoute.get(
  '/me',
  limiter,
  authAny,
  (req, res) => {
    return res.status(200).json(req.usuario);
  }
);


module.exports = authRoute;

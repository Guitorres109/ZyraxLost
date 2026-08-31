const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const router = express.Router();

const auth = require('../middlewares/auth');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const logger = require('../utils/logger');
const QRCode = require('qrcode');
const rateLimit = require('express-rate-limit');

const Usuario = require('../models/usuario');
const Sessao = require('../models/sessao');

const itemPerdido = require('../models/itemPerdido');
const itemEncontrado = require('../models/itemEncontrado');
const itemDevolvido = require('../models/itemDevolvido');

const Similaridade = require('../services/similaridadeService');
const backup = require('../services/backupService');


const { upload, deleteImage, setUploadFolder } = require("../middlewares/upload");
const { unslugify } = require('../utils/slugify');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: {
    error: "Muitas requisições, tente novamente mais tarde."
  }
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        erro: "Muitas tentativas de login. Tente novamente mais tarde."
    }
});



router.post('/auth/login', loginLimiter, async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      req.log.warn('Tentativa de Login sem email ou sem senha');

      return res.status(400).json({
        erro: 'E-mail e senha são obrigatórios'
      });
    }

    const usuario = await Usuario.findByEmail(email);

    if (!usuario) {
      req.log.warn('Tentativa de Login com credenciais inválidas');

      return res.status(401).json({
        erro: 'Credenciais inválidas'
      });
    }

    if (usuario.ativo === 0) {
      req.log.warn(
        `Tentativa de Login de um usuario inativo. ID: ${usuario.id}`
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
      req.log.warn(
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

    req.log.info(
      `${usuario.nome} fez login no sistema`
    );

    // =====================================================
    // 7. NÃO DEVOLVE O TOKEN
    // =====================================================

    console.log("Set-Cookie:", res.getHeader("Set-Cookie"));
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

    req.log.error(
      { erro: e },
      'Erro no Login'
    );

    return res.status(500).json({
      erro: 'Erro ao fazer Login'
    });
  }
});

router.post("/auth/logout", async (req, res) => {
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
        console.error("Erro ao realizar logout:", erro);

        return res.status(500).json({
            erro: "Erro ao realizar logout",
        });
    }
});

router.get("/auth/me", auth, (req, res) => {
    return res.status(200).json(req.usuario);
});

router.get('/item/retirar/qrcode', async (req, res) => {
  try {
    const link = req.query.q;

    if (!link) {
      return res.status(400).json({ error: 'URL não informada' });
    }

    const qrBuffer = await QRCode.toBuffer(link);

    res.writeHead(200, {
      'Content-Type': 'image/png'
    });

    res.end(qrBuffer);

  } catch (err) {
    req.log.error({
      erro: err
    }
      `Erro ao enviar qrcode`
    )
    res.status(500).json({ error: 'Erro ao gerar QR Code' });
    }
});

router.get("/similaridades", async (req, res) => {

  const resultados = await Similaridade.buscarSemelhantes();

  res.json(resultados);

});

router.post('/backup', auth, (req, res) => {
  try{
    backup.criarBackup();
    res.json({
        ok: true,
        mensagem: 'Backup criado com sucesso.'
    });
    req.log.info(`${req.usuario.nome} realizou um backup`)
  }catch(e){
    req.log.error({erro: e}, `${req.usuario.nome} tentou realizar um backup`)
    res.status(500).json({ erro: 'Erro ao criar backup' });
  }
});

// ===========================================
// Usuarios
// ===========================================

router.get('/usuarios', async (req, res) => {
  try {
    res.json(await Usuario.findAll());
  } catch (e) {
    req.log.error({erro: e},`Erro ao fornecer os dados de usuário`)
    res.status(500).json({ erro: "erro ao fornecer os dados" });
  }
});

router.get('/usuarios/info/:id', async (req, res) => {
  try {
    const infos = await Usuario.getInfos(req.params.id);
    if (infos === null || infos === undefined) {
      return res.status(404).json({ erro: "Usuário não encontrado" });
    }
    res.json({ infos });

  } catch (e) {
    req.log.error({erro: e},`Erro ao fornecer os dados de usuário`)
    res.status(500).json({ erro: "erro ao fornecer os dados" });
  }
});

router.get('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    res.json(usuario);
  } catch (e) {
    req.log.error({erro: e},`Erro ao fornecer os dados de usuário`)
    res.status(500).json({ erro: "erro ao buscar usuário" });
  }
});

router.post("/usuarios", async (req, res) => {
  try {
    const { nome, email, senha, turma, perfil, usuarioId } = req.body;

    if (!nome || !email || !senha || !turma) {
      return res.status(400).json({
        erro: "Nome, turma, email e senha são obrigatórios"
      });
    }

    const novoUsuario = await Usuario.create({
      nome,
      email,
      senha,
      turma,
      perfil,
      usuarioId
    });

    req.log.info(`Novo usuario cadastrado: ${novoUsuario.nome}`)

    return res.status(201).json(novoUsuario);

  } catch (e) {
    if (e.message?.includes("UNIQUE")) {
      return res.status(400).json({ erro: "E-mail já cadastrado" });
    }
    // req.log.error({erro: e},`${req.usuario.nome} tentou criar um usuário`)
    return res.status(500).json({ erro: "Erro ao criar usuário" });
  }
});

router.put('/usuarios/:id', auth, async (req, res) => {
  try {
    const { nome, email, senha, perfil, ativo, usuarioId } = req.body;

    const usuarioAtual = await Usuario.findById(req.params.id);
    if (!usuarioAtual) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const u = await Usuario.update(req.params.id, {
      nome,
      email,
      senha,
      perfil,
      ativo,
      usuarioId
    });

    res.json(u);
    req.log.info(`${req.usuario.nome} atualizou seus próprios dados`)

  } catch (e) {
    req.log.error({erro: e},`${req.usuario.nome} tentou atualizar seus próprios dados`)
    res.status(500).json({ erro: "Erro ao atualizar usuário" });
  }
});

router.delete('/usuarios/:id', auth, async (req, res) => {
  try {
    const ok = await Usuario.delete(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Usuário não encontrado' });
    // req.log.warn(`${req.usuario.nome} excluiu o usuario com id ${req.params.id}`)
    res.json({ mensagem: 'Usuário deletado' });
  } catch (e) {
    // req.log.error({erro: e},`${req.usuario.nome} tentou excluir o usuário com id ${req.params.id}`)
    res.status(500).json({ erro: "Erro ao deletar usuário" });
  }
});

// ===========================================
// Itens Perdidos
// ===========================================

router.get('/itens-perdidos', async (req, res) => {
  try{
    res.json(await itemPerdido.findAll())
  } catch(e){
    req.log.error({erro: e},`Erro ao fornecer dados de itens perdidos`)
    res.status(500).json({ erro: "Erro ao buscar itens perdidos" });}
})

// router.get('/itens-perdidos/:id', async (req, res) => {
//   try{
//     const item = await itemPerdido.findById(req.params.id);
//     if (!item) {
//       return res.status(404).json({ erro: 'Item não encontrado' });
//     }
//     res.json(item);
//   } catch(e){ 
//     req.log.error({erro: e},`Erro ao fornecer dados de itens perdidos`)
//     res.status(500).json({ erro: "erro ao buscar item" });}
// })

router.get('/itens-perdidos/:nome', async (req, res) => {
  try{
    const item = await itemPerdido.findByName(unslugify(req.params.nome));
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){ 
    req.log.error({erro: e},`Erro ao fornecer dados de itens perdidos`)
    res.status(500).json({ erro: "erro ao buscar item" });}
})

router.post("/itens-perdidos", auth, setUploadFolder("itens-perdidos"), upload.single("foto"), async (req, res) => {
  try {
    req.body.pessoa_perdeu_id = req.usuario.id
    const item = await itemPerdido.create({
      ...req.body,
      foto: req.file
        ? `itens-perdidos/${req.file.filename}`
        : "itens-perdidos/default.svg",
    });

    req.log.info(`${req.usuario.nome} cadastrou o item perdido "${item.titulo}"`)

    res.status(201).json(item);

  } catch (e) {
    console.error(e)
    req.log.error({erro: e},`${req.usuario.nome} tentou cadastrar um item perdido`)
    res.status(500).json({erro: "Erro ao cadastrar item perdido"});
  }
});

router.put( "/itens-perdidos/:id", auth, setUploadFolder("itens-perdidos"), upload.single("foto"), async (req, res) => {
    try {
      const clean = (v) => (v === undefined ? null : v);
      const dados = {
        pessoa_perdeu: clean(req.body.pessoa_perdeu),
        titulo: clean(req.body.titulo),
        categoria: clean(req.body.categoria),
        descricao: clean(req.body.descricao),
        local: clean(req.body.local),
        data_perda: clean(req.body.data_perda),
        foto: req.file ? req.file.filename : null,
      };


      const updated = await itemPerdido.update(req.params.id, dados);
      const item = await itemPerdido.findById(req.params.id);

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
      }

      req.log.info(`${req.params.nome} atualizou o cadastro do item ${item.titulo}`)

      return res.json(updated);
    } catch (e) {
      req.log.error({erro: e},`${req.params.nome} tentou atualizar o item perdido com id ${req.params.id}`)
      return res.status(500).json({
        erro: "Erro ao atualizar item perdido",
      });
    }
  }
);


router.delete("/itens-perdidos/:id", async (req, res) => {
  try {
    const item = await itemPerdido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    // req.log.warn(`${req.params.nome} excluiu o item "${item.titulo}"`)
    deleteImage(itemPerdido.foto);
    await itemPerdido.delete(req.params.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    // req.log.error({erro: e},`${req.params.nome} tentou excluir o item com id ${req.params.id}`)
    res.status(500).json({ erro: "Erro ao deletar item perdido" });
  }
});

// ===========================================
// Itens Encontrados
// ===========================================

router.get('/itens-encontrados', async (req, res) => {
  try{
    res.json(await itemEncontrado.findAll())
  } catch(e){
    req.log.error({erro: e},`Erro ao fornecer itens encontrados`)
    res.status(500).json({ erro: "Erro ao buscar itens encontrados" });
  }
})

// router.get('/itens-encontrados/:id', async (req, res) => {
//   try{
//     const item = await itemEncontrado.findById(req.params.id);
//     if (!item) {
//       return res.status(404).json({ erro: 'Item não encontrado' });
//     }
//     res.json(item);
//   } catch(e){
//     req.log.error({erro: e},`Erro ao fornecer itens encontrados`)
//     res.status(500).json({ erro: "Erro ao buscar item" });}
// })

router.get('/itens-encontrados/:nome', async (req, res) => {
  try{
    console.log(unslugify(req.params.nome))
    const item = await itemEncontrado.findByName(unslugify(req.params.nome));
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){
    req.log.error({erro: e},`Erro ao fornecer itens encontrados`)
    res.status(500).json({ erro: "Erro ao buscar item" });}
})

router.post("/itens-encontrados", auth, setUploadFolder("itens-encontrados"), upload.single("foto"), async (req, res) => {
  try {
    req.body.pessoa_encontrou_id = req.usuario.id
    // if (req.body.pessoa_encontrou_id !== req.usuario.id) {
    //   return res.status(403).json({ erro: "Acesso negado" });
    // }
    const item = await itemEncontrado.create({
      ...req.body,
      foto: req.file
        ? `itens-encontrados/${req.file.filename}`
        : "itens-encontrados/default.svg",
    });

    req.log.info(`${req.usuario.nome} cadastrou o item encontrado "${item.titulo}" `)

    res.status(201).json(item);

  } catch (e) {
    req.log.error({erro: e},`${req.usuario.nome} tentou cadastrar um item encontrado`)
    res.status(500).json({
      erro: "Erro ao criar item encontrado",
    });
  }
});

router.put( "/itens-encontrados/:id", setUploadFolder("itens-encontrados"), upload.single("foto"), async (req, res) => {
    try {
        if (req.body.pessoa_encontrou_id !== req.usuario.id) {
        return res.status(403).json({ erro: "Acesso negado" });
      }
      const clean = (v) => (v === undefined ? null : v);
      const dados = {
        pessoa_encontrou: clean(req.body.pessoa_encontrou),
        titulo: clean(req.body.titulo),
        categoria: clean(req.body.categoria),
        descricao: clean(req.body.descricao),
        local: clean(req.body.local),
        data_encontro: clean(req.body.data_encontro),
        foto: req.file ? req.file.filename : null,
      };


      const updated = await itemEncontrado.update(req.params.id, dados);
      const item = await itemEncontrado.findById(req.params.id);

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
        console.error("Item não encontrado")
      }

      req.log.info(`${req.params.nome} atualizou o cadastro do item "${item.titulo}" `)

      return res.json(updated);
    } catch (e) {
      req.log.error({erro: e},`${req.params.nome} tentou atualizar o cadastro do item com id ${req.params.id}`)
      return res.status(500).json({
        erro: "Erro ao atualizar item encontrado",
      });
    }
  }
);


router.delete("/itens-encontrados/:id", auth, async (req, res) => {
  try {
    const item = await itemEncontrado.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    req.log.warn(`${req.params.nome} excluiu o item ${item.titulo}`)
    deleteImage(itemEncontrado.foto);
    await itemEncontrado.delete(req.params.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    req.log.error({erro: e},`${req.params.nome} tentou excluir o item com id ${req.params.id}`)
    res.status(500).json({ erro: "Erro ao deletar item encontrado" });
  }
});

// ===========================================
// Itens Devolvidos
// ===========================================

router.get('/itens-devolvidos', async (req, res) => {
  try{
    res.json(await itemDevolvido.findAll())
  } catch(e){
    req.log.error({erro: e},`Erro ao fornecer itens devolvidos`)
    res.status(500).json({ erro: "Erro ao buscar itens devolvidos" });
  }
})

router.get('/itens-devolvidos/:id', async (req, res) => {
  try{
    const item = await itemDevolvido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){
    req.log.error({erro: e},`Erro ao fornecer itens devolvidos`)
    res.status(500).json({ erro: "Erro ao buscar item devolvido" });
  }
})

router.post("/itens-devolvidos", async (req, res) => {
  try {
    const item = await itemDevolvido.create({
      ...req.body,
    });

    req.log.info(`UM item perdido foi devolvido! ID: ${item._id}`)

    res.status(201).json(item);

  } catch (e) {
    req.log.error({erro: e},`Erro na devolução dos itens`)
    res.status(500).json({
      erro: "Erro ao criar item devolvido",
    });
  }
});

router.put( "/itens-devolvidos/:id", async (req, res) => {
    try {
      const clean = (v) => (v === undefined ? null : v);
      const dados = {
        pessoa_encontrou: clean(req.body.pessoa_encontrou),
        titulo: clean(req.body.titulo),
        categoria: clean(req.body.categoria),
        descricao: clean(req.body.descricao),
        local: clean(req.body.local),
        data_encontro: clean(req.body.data_encontro),
        foto: req.file ? req.file.filename : null,
      };


      const updated = await itemEncontrado.update(req.params.id, dados);
      const item = await itemEncontrado.findById(req.params.id);

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
      }
      return res.json(updated);
    } catch (e) {
      req.log.error({erro: e},`Erro ao atualizar itens devolvidos`)
      return res.status(500).json({
        erro: "Erro ao atualizar item encontrado",
      });
    }
  }
);


router.delete("/itens-devolvidos/:id", auth, async (req, res) => {
  try {
    const item = await itemDevolvido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    await itemDevolvido.delete(req.params.id, req.usuario.id);
    req.log.warn(`${req.params.nome} excluiu a devolução dos itens ${item.item_encontrado_id} e ${item.item_perdido_id}`)
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    req.log.error({erro: e},`${req.params.nome} tentou excluir o alguns itens devolvidos`)
    res.status(500).json({ erro: "Erro ao deletar item devolvido" });
  }
});


module.exports = router;

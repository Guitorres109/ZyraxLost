const express = require('express');
const auth = require('../middlewares/auth');
const logger = require('../utils/logger');
const {obterLogs} = require('../services/logService')
const { logInfo, logWarn, logError, logDebug } = require('../utils/logger');
const QRCode = require('qrcode');
const Usuario = require('../models/usuario');
const itemPerdido = require('../models/itemPerdido');
const itemEncontrado = require('../models/itemEncontrado');
const itemDevolvido = require('../models/itemDevolvido');
const Similaridade = require('../services/similaridadeService');
const Sessao = require("../models/sessao")
const backup = require('../services/backupService');
const { upload, deleteImage, setUploadFolder } = require("../middlewares/upload");
const { slugify, unslugify } = require('../utils/slugify');
const filtro = require('../middlewares/filtro')
const { limiter } = require('../utils/limiters');
const turmas = require('../models/turma');
const {obterLocalizacoes} = require('../services/localizacaoService.js')
const authAdm = require('../middlewares/authAdm.js');
const authAny = require('../middlewares/authAny.js');
const createToken = require('../services/createToken.js');
const { enviarParaUsuario } = require('../services/socketService.js');
const router = express.Router();

router.post("/webhooks/retirada-confirmada", async (req, res) => {
    try {
        const {
            usuario_id,
            item_devolvido_id,
            mensagem
        } = req.body;

        if (!usuario_id) {
            return res.status(400).json({
                erro: "usuario_id não informado"
            });
        }

        enviarParaUsuario(usuario_id, {
            type: "RETIRADA_CONCLUIDA",
            message: mensagem || "Retirada concluída!",
            itemDevolvidoId: item_devolvido_id
        });

        return res.status(200).json({
            sucesso: true
        });

    } catch (e) {
        console.error("Erro no webhook:", e);

        return res.status(500).json({
            erro: "Erro ao processar webhook"
        });
    }
});


router.get("/similaridades", limiter, async (req, res) => {

  const resultados = await Similaridade.buscarSemelhantes();

  res.json(resultados);

});

router.get("/logs", authAdm, limiter, async (req, res) => {
  try {
    if (req.usuario?.perfil !== "Administrador")
      return res.status(403).json({ erro: "Acesso restrito" });
    const logs = await obterLogs();
    res.json({
      logs,
    });
  } catch (err) {
    console.error("Erro ao obter logs:", err);
    res.status(500).json({
      erro: "Erro ao obter logs",
    });
  }
});

router.get("/backups", authAdm, async (req, res) => {
  try {
    if (req.usuario?.perfil !== "Administrador") {
      return res.status(403).json({
        erro: "Acesso restrito",
      });
    }
    const backups = backup.listarBackups();

    res.json(backups);
  } catch (err) {
    console.error("Erro ao listar backups:", err);

    res.status(500).json({
      erro: "Erro ao listar backups",
    });
  }
});

router.post('/backup', limiter, authAdm, (req, res) => {
  try{
    if (req.usuario?.perfil !== "Administrador")
      return res.status(403).json({ erro: "Acesso restrito" });
    backup.criarBackup();
    res.json({
        ok: true,
        mensagem: 'Backup criado com sucesso.'
    });
    logInfo(`${req.usuario.nome} realizou um backup`)
  }catch(e){
    console.error(e)
    logError(`${req.usuario.nome} tentou realizar um backup`)
    res.status(500).json({ erro: 'Erro ao criar backup' });
  }
});

// ===========================================
// Usuarios
// ===========================================

router.get('/usuarios', authAny, limiter, async (req, res) => {
  try {
    res.json(await Usuario.findAll(false));
  } catch (e) {
    console.error(e)
    logError(`Erro ao fornecer os dados de usuário`)
    console.error(e)
    res.status(500).json({ erro: "erro ao fornecer os dados" });
  }
});

router.get('/usuarios/info/:id', limiter, async (req, res) => {
  try {
    const infos = await Usuario.getInfos(req.params.id);
    if (infos === null || infos === undefined) {
      return res.status(404).json({ erro: "Usuário não encontrado" });
    }
    res.json({ infos });

  } catch (e) {
    console.error(e)
    logError(`Erro ao fornecer os dados de usuário`)
    res.status(500).json({ erro: "erro ao fornecer os dados" });
  }
});

router.get('/usuarios/:id', limiter, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    res.json(usuario);
  } catch (e) {
    logError(`Erro ao fornecer os dados de usuário`)
    console.error(e)
    res.status(500).json({ erro: "erro ao buscar usuário" });
  }
});

router.get('/usuarios/social/:username', limiter, async (req, res) => {
    try {
        const usuario = await Usuario.findByUsername(
            req.params.username,
            true
        );
        if (!usuario) {
            return res.status(404).json({
                erro: 'Usuário não encontrado'
            });
        }
        return res.json(usuario);
    } catch (e) {
        console.error(e);
        logError(
            'Erro ao fornecer os dados de usuário'
        );
        return res.status(500).json({
            erro: 'Erro ao buscar usuário'
        });
    }
});

router.get("/usuarios/social/coins/ranking", async (req, res) => {
    try {
        const usuarios = await Usuario.findAll();

        const ranking = [...usuarios].sort(
            (a, b) => (Number(b.coins) || 0) - (Number(a.coins) || 0)
        );

        return res.status(200).json(ranking);
    } catch (error) {
        console.error("Erro ao buscar ranking de usuários:", error);

        return res.status(500).json({
            erro: "Erro ao buscar o ranking de usuários."
        });
    }
});

router.post("/usuarios", limiter, filtro(["nome", "email", "turma"]), async (req, res) => {
  try {
    const { nome, email, username, senha, turma} = req.body;
    const perfil = "Usuário"

    if (!nome || !email || !username || !senha || !turma) {
      return res.status(400).json({
        erro: "Nome, turma, email e senha são obrigatórios"
      });
    }

    const novoUsuario = await Usuario.create({
      nome,
      email,
      username,
      senha,
      turma,
      perfil,
    });

    logInfo(`Novo usuario cadastrado: ${novoUsuario.nome}`)

    return res.status(201).json(novoUsuario);

  } catch (e) {
    if (e.message?.includes("E-mail já cadastrado")) {
      return res.status(400).json({ erro: "Este email já está sendo utilizado" });
    }
    if (e.message?.includes("Username já cadastrado")) {
      return res.status(400).json({ erro: "Este nome de usuario já está sendo utilizado" });
    }

    console.error(e)
    logError("Erro ao cadastrar usuario")
    return res.status(500).json({ erro: "Ocorreu um erro ao cadastrar seu usuário" });
  }
});

router.put('/usuarios/:id', limiter, authAny, filtro(["nome", "email", "turma"]), async (req, res) => {
  try {
    if (req.params.id != req.usuario.id) return res.status(403).json({ erro: "Acesso não autorizado"})
    const { nome, email, turma, username, senha} = req.body;

    const usuarioAtual = await Usuario.findById(req.params.id);
    if (!usuarioAtual) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const u = await Usuario.update(req.params.id, {
      nome,
      email,
      turma,
      username,
      senha,
    });

    Sessao.excluirDoUsuario(req.params.id)

    res.json(u);
    logInfo(`${req.usuario.nome} atualizou seus próprios dados`)

  } catch (e) {
    console.error(e)
    if (e.message?.includes("E-mail já cadastrado")) {
      return res.status(400).json({ erro: "Este email já está sendo utilizado" });
    }
    if (e.message?.includes("Username já cadastrado")) {
      return res.status(400).json({ erro: "Este nome de usuario já está sendo utilizado" });
    }
    logError(`${req.usuario.nome} tentou atualizar seus próprios dados`)
    res.status(500).json({ erro: "Ocorreu um erro ao atualizar seu usuário" });
  }
});

router.patch('/usuarios/:id/turma', authAdm, limiter, async (req, res ) => {
  try{
    const usuario = await Usuario.findById(req.params.id)
    const turma = await turmas.findById(req.body.turma_id)
    if(!usuario) return res.status(404).json(`Não existe nenhum usuário com Id ${req.params.id}`)
    const info = await Usuario.updateTurma(req.params.id, req.body)
    if (info === null) {
      res.status(400).json({erro: `O usuário ${usuario.nome} já esta inscrito em ${turma.nome}`})
    } else {
      res.status(200).json(info)
      logInfo(`${req.usuario.nome} moveu o usuário ${usuario.nome} para a turma ${turma.nome}`)
    }
  } catch(e) {
    console.error(e)
    logError(`${req.usuario.nome} tentou atualizar os dados da turma do usuario com id ${req.params.id}`)
    res.status(500).json({ erro: "Ocorreu um erro ao atualizar a turma do usuario" });
  }
})

router.patch('/usuarios/:id/perfil/autorization', authAdm, limiter, async (req, res ) => {
  try{
    if (req.usuario.id == req.params.id) return res.status(400).json({erro: "Você não pode editar o seu próprio perfil de acesso"})
    if (!["Administrador", "Usuário"].includes(req.body.perfil)) return res.status(400).json({ erro: "Dados inválidos."});
    const usuario = await Usuario.findById(req.params.id)
    if(!usuario) return res.status(404).json(`Não existe nenhum usuário com Id ${req.params.id}`)
    console.log(req.params.id, req.body)
    if (req.body.ativo === 0) {
      Usuario.banirUsuario(req.params.id)
    }
    const info = await Usuario.updatePerfil(req.params.id, req.body)
    res.status(200).json(info)
    logInfo(`${req.usuario.nome} alterou as permissões do usuário ${usuario.nome}`)
  } catch(e) {
    console.error(e)
    logError(`${req.usuario.nome} tentou atualizar os dados da turma do usuario com id ${req.params.id}`)
    res.status(500).json({ erro: "Ocorreu um erro ao atualizar a turma do usuario" });
  }
})

router.delete(
  "/usuarios/:id",
  limiter,
  authAny,
  async (req, res) => {
    try {
      const idAlvo = req.params.id;
      const usuarioLogado = req.usuario;

      if (!idAlvo) {
        return res.status(400).json({
          erro: "ID do usuário não informado"
        });
      }

      const usuarioAlvo =
        await Usuario.findById(idAlvo);

      if (!usuarioAlvo) {
        return res.status(404).json({
          erro: "Usuário não encontrado"
        });
      }

      if (usuarioLogado.perfil !== "Administrador") {
        if (
          String(usuarioLogado.id) !==
          String(idAlvo)
        ) {
          return res.status(403).json({
            erro:
              "Você só pode excluir o seu próprio perfil"
          });
        }
      }

      else {
        if (
          String(usuarioAlvo.perfil) ===
          "Administrador" &&
          String(usuarioLogado.id) !==
          String(idAlvo)
        ) {
          return res.status(403).json({
            erro:
              "Um administrador não pode excluir outro administrador"
          });
        }
      }
      const ok =
        await Usuario.delete(idAlvo);
      if (!ok) {
        return res.status(404).json({
          erro: "Usuário não encontrado"
        });
      }
      // =====================================================
      // REMOVE SESSÕES
      // =====================================================
      await Sessao.excluirDoUsuario(idAlvo);
      if (
        String(usuarioLogado.id) ===
        String(idAlvo)
      ) {
        logWarn(
          `${usuarioLogado.nome} excluiu o próprio usuário`
        );
      } else {
        logWarn(
          `${usuarioLogado.nome} excluiu o usuário ${usuarioAlvo.nome}`
        );
      }
      return res.json({
        mensagem: "Usuário deletado"
      });
    } catch (e) {
      console.error(e);
      logError(
        `${req.usuario?.nome || "Usuário"} tentou excluir um usuário`
      );
      return res.status(500).json({
        erro: "Erro ao deletar usuário"
      });

    }
  }
);


// ===========================================
// Itens Perdidos
// ===========================================

router.get('/itens-perdidos', limiter, async (req, res) => {
  try{
    res.json(await itemPerdido.findAll())
  } catch(e){
    logError(`Erro ao fornecer dados de itens perdidos`)
    console.error(e)
    res.status(500).json({ erro: "Erro ao buscar itens perdidos" });}
})

router.get('/itens-perdidos/analytics', limiter, async (req, res) => {
  try{
    res.json(await itemPerdido.findAllAnalytics())
  } catch(e){
    logError(`Erro ao fornecer dados de itens perdidos`)
    console.error(e)
    res.status(500).json({ erro: "Erro ao buscar itens perdidos" });}
})

router.get('/itens-perdidos/id/:id', async (req, res) => {
  try{
    const item = await itemPerdido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){ 
    req.log.error({erro: e},`Erro ao fornecer dados de itens perdidos`)
    res.status(500).json({ erro: "erro ao buscar item" });}
})

router.get('/itens-perdidos/:nome', limiter, async (req, res) => {
  try {
    const slug = req.params.nome;

    const itens = await itemPerdido.findAll();

    const item = itens.find(
      (item) => slugify(item.titulo) === slug
    );

    if (!item) {
      return res.status(404).json({
        erro: 'Item não encontrado'
      });
    }

    return res.json(item);

  } catch (e) {
    console.error(e);
    logError("Erro ao fornecer itens encontrados");

    return res.status(500).json({
      erro: "Erro ao buscar item"
    });
  }
});

router.post("/itens-perdidos", limiter, authAny, setUploadFolder("itens-perdidos"), upload.single("foto"), filtro(["titulo","descricao","local"]), async (req, res) => {
  try {
    const data = new Date();
    const dataBody = new Date(`${req.body.data_perda}T00:00:00`);
    if (isNaN(dataBody.getTime()) || dataBody > data) return res.status(400).json({ erro: "Adicione uma data válida" });
    if (!req.file) return res.status(400).json({ erro: "A imagem do item é obrigatória"});
    req.body.pessoa_perdeu_id = req.usuario.id
    const item = await itemPerdido.create({
      ...req.body,
      foto: req.file
        ? `itens-perdidos/${req.file.filename}`
        : "itens-perdidos/default.svg",
    });

    logInfo(`${req.usuario.nome} cadastrou o item perdido "${item.titulo}"`)

    res.status(201).json(item);

  } catch (e) {
    console.error(e)
    logError(`${req.usuario.nome} tentou cadastrar um item perdido`)
    res.status(500).json({erro: "Erro ao cadastrar item perdido"});
  }
});

router.put("/itens-perdidos/:id", limiter, authAny, setUploadFolder("itens-perdidos"), upload.single("foto"), filtro(["titulo","descricao","local"]), async (req, res) => {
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
      if (item.pessoa_perdeu.id != req.usuario.id) return res.status(403).json({erro: "Acesso não autorizado"})

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
      }

      logInfo(`${req.usuario.nome} atualizou o cadastro do item ${item.titulo}`)

      return res.json(updated);
    } catch (e) {
      logError(`${req.usuario.nome} tentou atualizar o item perdido com id ${req.params.id}`)
      return res.status(500).json({
        erro: "Erro ao atualizar item perdido",
      });
    }
  }
);


router.delete("/itens-perdidos/:id", limiter, authAny, async (req, res) => {
  try {
    const item = await itemPerdido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    
    if (item.pessoa_perdeu.username != req.usuario.username) return res.status(403).json("Não autorizado")
    logWarn(`${req.usuario.nome} excluiu o item "${item.titulo}"`)
    deleteImage(item.foto);
    await itemPerdido.delete(req.params.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    logError(`${req.usuario.nome} tentou excluir o item com id ${req.params.id}`)
    res.status(500).json({ erro: "Erro ao deletar item perdido" });
  }
});

// ===========================================
// Itens Encontrados
// ===========================================

router.get('/itens-encontrados', limiter, async (req, res) => {
  try{
    res.json(await itemEncontrado.findAll())
  } catch(e){
    console.error(e)
    logError(`Erro ao fornecer itens encontrados`)
    res.status(500).json({ erro: "Erro ao buscar itens encontrados" });
  }
})

router.get('/itens-encontrados/analytics', limiter, async (req, res) => {
  try{
    res.json(await itemEncontrado.findAllAnalytics())
  } catch(e){
    console.error(e)
    logError(`Erro ao fornecer itens encontrados`)
    res.status(500).json({ erro: "Erro ao buscar itens encontrados" });
  }
})

router.get('/itens-encontrados/id/:id', async (req, res) => {
  try{
    const item = await itemEncontrado.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){
    req.log.error({erro: e},`Erro ao fornecer itens encontrados`)
    res.status(500).json({ erro: "Erro ao buscar item" });}
})

router.get('/itens-encontrados/:nome', limiter, async (req, res) => {
  try {
    const slug = req.params.nome;

    const itens = await itemEncontrado.findAll();

    const item = itens.find(
      (item) => slugify(item.titulo) === slug
    );

    if (!item) {
      return res.status(404).json({
        erro: 'Item não encontrado'
      });
    }

    return res.json(item);

  } catch (e) {
    console.error(e);
    logError("Erro ao fornecer itens encontrados");

    return res.status(500).json({
      erro: "Erro ao buscar item"
    });
  }
});

router.get('/itens-encontrados/retirar/qrcode/:id', authAny, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        error: 'ID do item não informado'
      });
    }

    const item_token = await itemEncontrado.getToken(id);

    if (!item_token) {
      return res.status(404).json({
        error: 'Este item não existe ou ainda não possui um token de retirada'
      });
    }
    const qrData = { token: item_token };

    const qrBuffer = await QRCode.toBuffer(
      JSON.stringify(qrData)
    );

    res.set({
      'Content-Type': 'image/png',
      'Content-Length': qrBuffer.length
    });

    return res.send(qrBuffer);

  } catch (err) {
    logError('Erro ao gerar QR Code de retirada');

    console.error(err);

    return res.status(500).json({
      error: 'Erro ao gerar QR Code'
    });
  }
});

router.get("/itens-encontrados/retirar/token/:id", authAny, async (req, res) => {
  try{
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        error: 'ID do item não informado'
      });
    }
    
    const item_token = await itemEncontrado.getToken(id)

    if (!item_token) {
      return res.status(404).json({
        error: 'Este item não existe ou ainda não possui um token de retirada'
      });
    }

    res.json({item_token})
  }catch(e){
    logError('Erro ao enviar token de retirada');

    console.error(e);

    return res.status(500).json({
      error: 'Erro ao enviar token'
    });
  }
})

router.post(
  "/itens-encontrados/retirar/consultar",
  authAny,
  async (req, res) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({
          erro: "Token não informado"
        });
      }

      const item = await itemEncontrado.findByToken(token);

      if (!item) {
        return res.status(404).json({
          erro: "Token inválido ou item não encontrado"
        });
      }

      if (item.devolvido) {
        return res.status(409).json({
          erro: "Este item já foi devolvido"
        });
      }

      return res.json(item);

    } catch (error) {
      console.error(error);

      return res.status(500).json({
        erro: "Erro ao consultar retirada"
      });
    }
  }
);

router.post("/itens-encontrados/token/gerar/:id", async (req, res) => {
  try {
      const id = req.params.id
      const item = await itemEncontrado.findById(id)
      const token = await createToken(item)
      logInfo(`Token de retirada gerado para o item ${item.titulo}`)
      return res.json({token: token})
  } catch (error) {
    console.error(error);
    logError('Erro ao gerar token de retirada');
    return res.status(500).json({
      erro: "Erro ao gerar token"
    });
  }
})
router.post("/itens-encontrados", limiter, authAny, setUploadFolder("itens-encontrados"), upload.single("foto"), filtro(["titulo","descricao","local"]), async (req, res) => {
  try {
    const data = new Date();
    const dataBody = new Date(`${req.body.data_encontro}T00:00:00`);
    if (isNaN(dataBody.getTime()) || dataBody > data) return res.status(400).json({ erro: "Adicione uma data válida" });
    if (!req.file) return res.status(400).json({ erro: "A imagem do item é obrigatória"});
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

    logInfo(`${req.usuario.nome} cadastrou o item encontrado "${item.titulo}" `)

    res.status(201).json(item);

  } catch (e) {
    console.error(e)
    logError(`${req.usuario.nome} tentou cadastrar um item encontrado`)
    res.status(500).json({
      erro: "Erro ao criar item encontrado",
    });
  }
});

router.put( "/itens-encontrados/:id", limiter, setUploadFolder("itens-encontrados"), upload.single("foto"), filtro(["titulo","descricao","local"]), async (req, res) => {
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
      }

      logInfo(`${req.usuario.nome} atualizou o cadastro do item "${item.titulo}" `)

      return res.json(updated);
    } catch (e) {
      console.error(e)
      logError(`${req.usuario.nome} tentou atualizar o cadastro do item com id ${req.params.id}`)
      return res.status(500).json({
        erro: "Erro ao atualizar item encontrado",
      });
    }
  }
);


router.delete("/itens-encontrados/:id", limiter, authAny, async (req, res) => {
  try {
    const item = await itemEncontrado.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    if (item.pessoa_encontrou.username != req.usuario.username) return res.status(403).json("Não autorizado")
    logWarn(`${req.usuario.nome} excluiu o item ${item.titulo}`)
    deleteImage(item.foto);
    await itemEncontrado.delete(req.params.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    console.error(e)
    logError(`${req.usuario.nome} tentou excluir o item com id ${req.params.id}`)
    res.status(500).json({ erro: "Erro ao deletar item encontrado" });
  }
});

// ===========================================
// Itens Devolvidos
// ===========================================

router.get('/itens-devolvidos', limiter, async (req, res) => {
  try{
    res.json(await itemDevolvido.findAll())
  } catch(e){
    console.error(e)
    logError(`Erro ao fornecer itens devolvidos`)
    res.status(500).json({ erro: "Erro ao buscar itens devolvidos" });
  }
})

router.get('/itens-devolvidos/:id', limiter, async (req, res) => {
  try{
    const item = await itemDevolvido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){
    console.error(e)
    logError(`Erro ao fornecer itens devolvidos`)
    res.status(500).json({ erro: "Erro ao buscar item devolvido" });
  }
})

router.post("/itens-devolvidos", authAny, limiter, filtro(["titulo", "descricao", "local"]), async (req, res) => {
    try {
      const {
        token,
        item_encontrado_id,
        pessoa_retirou_username,
        pessoa_encontrou,
        observacao
      } = req.body;

      // =========================
      // Validações iniciais
      // =========================

      if (!token) {
        return res.status(400).json({
          erro: "Token não informado"
        });
      }

      if (!item_encontrado_id) {
        return res.status(400).json({
          erro: "item encontrado não informado"
        });
      }

      if (!req.body.pessoa_retirou_username) {
        return res.status(400).json({
          erro: "pessoa que retirou não informado"
        });
      }

      // =========================
      // Busca o item encontrado
      // =========================

      const token_item_Encontrado = await itemEncontrado.getToken(item_encontrado_id);

      if (!token_item_Encontrado) {
        return res.status(404).json({
          erro: "Item encontrado não existe"
        });
      }

      // =========================
      // Validação do token
      // =========================

      /*
       * Aqui você precisa comparar o token recebido
       * com o token que foi gerado para esse item.
       *
       * Se o token estiver salvo no banco:
       * 
       */

      if (token_item_Encontrado !== token) {
        return res.status(403).json({
          erro: "Token inválido"
        });
      }

      // =========================
      // Busca o item perdido relacionado
      // =========================

      const resultado =
        await Similaridade.buscarItemPerdidoRelacionado(
          item_encontrado_id
        );


      if (!resultado) {
        return res.status(404).json({
          erro: "Não foi encontrado um item perdido suficientemente semelhante"
        });
      }

      const item_Perdido = resultado.itemPerdido;

      // =========================
      // Busca pessoa que encontrou
      // =========================

      const pessoaEncontrou =
        await Usuario.findByUsername(pessoa_encontrou);

      if (!pessoaEncontrou) {
        return res.status(404).json({
          erro: "Usuário que encontrou o item não existe"
        });
      }

      const pessoaPerdeu =
        await Usuario.findByUsername(item_Perdido.pessoa_perdeu.username);

      if (!pessoaPerdeu) {
        return res.status(404).json({
          erro: "Usuário que encontrou o item não existe"
        });
      }

      // =========================
      // Validação da pessoa que perdeu
      // =========================

      if (
        String(pessoa_retirou_username) !==
        String(pessoaPerdeu.username)
      ) {
        return res.status(403).json({
          erro: "Apenas a pessoa que perdeu o item pode retirá-lo"
        });
      }


      // =========================
      // Cria devolução
      // =========================

      console.log({
        item_perdido_id: item_Perdido.id,

        item_encontrado_id: item_encontrado_id,

        pessoa_retirou_username,

        pessoa_perdeu_username: item_Perdido.pessoa_perdeu.username,

        pessoa_encontrou_id: pessoaEncontrou.id,

        observacao
      })

      const item = await itemDevolvido.create({

        item_perdido_id: item_Perdido.id,

        item_encontrado_id: item_encontrado_id,

        pessoa_retirou_username,

        pessoa_perdeu_username: item_Perdido.pessoa_perdeu.username,

        pessoa_encontrou_id: pessoaEncontrou.id,

        observacao

      });

      await fetch("http://localhost:3000/api/webhooks/retirada-confirmada", {
          method: "POST",
          headers: {
              "Content-Type": "application/json"
          },
          body: JSON.stringify({
              usuario_id: pessoaPerdeu.id,
              item_devolvido_id: item.id,
              mensagem: "Retirada concluída!"
          })
      });

      const usuarioId = req.usuario.id;

      logInfo(
        `O usuario ${pessoa_retirou_username} retirou um item`
      );

      enviarParaUsuario(usuarioId, {
          type: "ITEM_RETIRADO",
          message: "Item retirado com sucesso!"
      });

      return res.status(201).json({
        mensagem: "Item devolvido com sucesso",
        itemDevolvido: item,

        correspondencia: {
          similaridade: Number(
            (resultado.similaridade * 100).toFixed(2)
          ),
          itemPerdido: itemPerdido,
          itemEncontrado: itemEncontrado
        }
      });

    } catch (e) {

      console.error(e);

      logError(`Erro na devolução dos itens`);

      return res.status(500).json({
        erro: "Erro ao criar item devolvido"
      });
    }
  }
);

router.put( "/itens-devolvidos/:id", limiter, authAny, filtro(["titulo","descricao","local"]), async (req, res) => {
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
      logInfo(`O usuario ${req.usuario.nome} atualizou o item devolvido "${updated.nome}"`)
      return res.json(updated);
    } catch (e) {
      console.error(e)
      logError(`Erro ao atualizar itens devolvidos`)
      return res.status(500).json({
        erro: "Erro ao atualizar item encontrado",
      });
    }
  }
);


router.delete("/itens-devolvidos/:id", limiter, authAny, async (req, res) => {
  try {
    const item = await itemDevolvido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    await itemDevolvido.delete(req.params.id, req.usuario.id);
    logWarn(`${req.usuario.nome} excluiu a devolução dos itens ${item.item_encontrado_id} e ${item.item_perdido_id}`)
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    console.error(e)
    logError(`${req.usuario.nome} tentou excluir o alguns itens devolvidos`)
    res.status(500).json({ erro: "Erro ao deletar item devolvido" });
  }
});

router.get("/turmas", limiter, async (req, res) => {
  try {
    const resultado = await turmas.findAll();
    res.json(resultado);

  } catch (e) {
    console.error(e);

    logError("Erro ao fornecer turmas");

    res.status(500).json({
      erro: "Erro ao fornecer turmas"
    });
  }
});


router.get("/turmas/:id", limiter, async (req, res) => {
  try{
    const id = req.params.id
    res.json(await turmas.findById(id))
  }catch(e){
    console.error(e)
    logError(`Erro ao fornecer turmas por id`)
    res.status(500).json({ erro: "Erro ao fornecer turmas" });
  }
})

router.post("/turmas", limiter, authAny, async (req, res) => {
  try{
    if (req.usuario.perfil != "Administrador") return res.status(403).json("Acesso não autorizado")
    const novaTurma = await turmas.create({
      ...req.body,
    });

    logInfo(`O administrador ${req.usuario.nome} cadastrou uma nova turma`)

    res.status(201).json(novaTurma);
  }catch(e){
    console.error(e)
    logError(`O administrador ${req.usuario.nome} tentou cadastrar uma nova turma`)
    res.status(500).json({ erro: "Erro ao criar nova turma" });
  }
})

router.delete("/turmas/:id", authAdm, limiter, async (req, res) => {
  try {
    const turmaId = Number(req.params.id);

    // Busca a turma
    const turma = await turmas.findById(turmaId);

    if (!turma) {
      return res.status(404).json({
        erro: "Turma não encontrada"
      });
    }

    // Busca todos os usuários
    const usuarios = await Usuario.findAll(false);

    // Verifica se existe algum usuário pertencente à turma
    const usuariosNaTurma = usuarios.filter(usuario => {
      return Number(usuario.turma?.id) === turmaId;
    });

    // Não permite excluir turma que possui usuários
    if (usuariosNaTurma.length > 0) {
      return res.status(400).json({
        erro: "Não é possível excluir uma turma com usuários",
        mensagem: `A turma "${turma.nome}" possui ${usuariosNaTurma.length} usuário(s) vinculado(s).`
      });
    }

    // Exclui a turma
    await turmas.delete(turmaId, req.usuario.id);

    logWarn(`${req.usuario.nome} excluiu a turma ${turma.nome}`);

    res.json({
      mensagem: "Turma deletada com sucesso"
    });

  } catch (e) {
    console.error(e);

    logError(`Erro ao deletar turma`);

    res.status(500).json({
      erro: "Erro ao deletar turma"
    });
  }
});

router.get("/localizacoes", limiter, async (req, res) => {
  try{
    res.json( await obterLocalizacoes())
  } catch(e){
    console.error(e)
    logError(`O administrador ${req.usuario.nome} tentou cadastrar uma nova turma`)
    res.status(500).json({ erro: "Erro ao criar nova turma" });
  }
})

module.exports = router

const { ready, query, run, get } = require('../database/sqlite');
const bcrypt = require('bcryptjs');
const { response, json } = require('express');
const fs = require('fs');
const path = require('path');
const titulos = require('../json/titulos.json');
const Sessao = require('./sessao');
const turma = require("./turma")
const sessao = require("./sessao");
const turmas = require('./turma');

async function getTurmaId(turma_id) {
  if (!turma_id) return null;

  const turmaUser = await turma.findById(turma_id);

  return turmaUser;
}

async function formatarUsuario(row, social = false) {
  if (!row) return null;

  const turmaUser = await getTurmaId(row.turma_id);

  if (!social) {
    return {
      _id: row.id,
      id: row.id,
      nome: row.nome,
      email: row.email,
      username: row.username,
      turma: turmaUser,
      perfil: row.perfil,
      coins: row.coins,
      titulo: row.titulo,
      ativo: row.ativo === 1,
      foto: row.foto,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  return {
    nome: row.nome,
    email: row.email,
    username: row.username,
    turma: turmaUser,
    perfil: row.perfil,
    ativo: row.ativo === 1,
    coins: row.coins,
    titulo: row.titulo,
    foto: row.foto
  };
}


const Usuario = {

  /// Pegar todos os usuarios
async findAll(social = false) {
  await ready;

  const rows = query(`
    SELECT * FROM usuarios ORDER BY created_at DESC
  `);

  return Promise.all(
    rows.map((row) => formatarUsuario(row, social))
  );
},

// Buscar usuarios por email
async findByEmail(email) {
  await ready;

  return get(
    'SELECT * FROM usuarios WHERE email = ?',
    [email.toLowerCase().trim()]
  );
},

async findByName(name) {
  await ready;

  return get(
    'SELECT * FROM usuarios WHERE nome = ?',
    [name.toLowerCase().trim()]
  );
},


async findByUsername(username, social = false) {
  await ready;

  const rows = query(
    `
    SELECT
        id,
        nome,
        email,
        username,
        turma_id,
        perfil,
        coins,
        titulo,
        ativo,
        foto,
        created_at,
        updated_at
    FROM usuarios
    WHERE username = ?
    LIMIT 1
    `,
    [username.toLowerCase()]
  );

  if (!rows.length) {
    return null;
  }

  return await formatarUsuario(rows[0], social);
},


// Buscar usuarios por ID
async findById(id, social = false) {
  await ready;

  const row = get(
    `
    SELECT
        id,
        nome,
        username,
        email,
        turma_id,
        perfil,
        coins,
        titulo,
        ativo,
        foto,
        created_at,
        updated_at
    FROM usuarios
    WHERE id = ?
    `,
    [id]
  );

  if (!row) {
    return null;
  }

  if (!social) {
    return await formatarUsuario(row);
  }

  if (social) {
    return await formatarUsuario(row, true);
  }
},

    
    verificarSenha(senhaDigitada, hashSalvo) {
      return bcrypt.compare(senhaDigitada, hashSalvo);
    },

    async getInfos(id) {
      await ready;

      const rows = await query(
          `SELECT coins, titulo, username FROM usuarios WHERE id = ?`,
          [id]
      );

      const user = rows[0];

      if (!user) {
          throw new Error("Usuário não encontrado.");
      }

      return {
          coins: user.coins,
          titulo: user.titulo,
          username: user.username
      };
  },

    async setCoins(coins, usuarioId, operacao = "somar") {
    await ready;

    const quantidade = Number(coins);

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        throw new Error("Quantidade de coins inválida.");
    }

    if (operacao !== "somar" && operacao !== "subtrair") {
        throw new Error(
            "Operação inválida. Use 'somar' ou 'subtrair'."
        );
    }

    const user = await get(
        `SELECT id, coins FROM usuarios WHERE id = ?`,
        [usuarioId]
    );

    if (!user) {
        throw new Error("Usuário não encontrado.");
    }

    const saldoAtual = Number(user.coins) || 0;

    // Se for subtração e o usuário não tiver coins,
    // simplesmente não desconta nada.
    if (operacao === "subtrair" && saldoAtual === 0) {
        const titulo = await Usuario.definirTitulo(usuarioId);

        return {
            coins: 0,
            ...titulo
        };
    }

    // Se tiver algumas coins, mas não o suficiente,
    // também não deixa o saldo ficar negativo.
    if (
        operacao === "subtrair" &&
        saldoAtual < quantidade
    ) {
        const novoSaldo = 0;

        await run(
            `UPDATE usuarios
             SET coins = ?
             WHERE id = ?`,
            [novoSaldo, usuarioId]
        );

        const titulo = await Usuario.definirTitulo(usuarioId);

        return {
            coins: novoSaldo,
            ...titulo
        };
    }

    const novoSaldo =
        operacao === "somar"
            ? saldoAtual + quantidade
            : saldoAtual - quantidade;

    await run(
        `UPDATE usuarios
         SET coins = ?
         WHERE id = ?`,
        [novoSaldo, usuarioId]
    );

    const titulo = await Usuario.definirTitulo(usuarioId);

    return {
        coins: novoSaldo,
        ...titulo
    };
},

async definirTitulo(usuarioId) {
    await ready;

    const user = await get(
        `SELECT coins FROM usuarios WHERE id = ?`,
        [usuarioId]
    );

    if (!user) {
        throw new Error("Usuário não encontrado.");
    }

    const coins = Number(user.coins) || 0;

    let tipo;
    let nivel;

    /*
     * COINS POSITIVOS
     * Quanto mais coins, melhor o título.
     */
    if (coins >= 0) {
        tipo = "Achados";

        if (coins >= 1000) nivel = 1;
        else if (coins >= 900) nivel = 2;
        else if (coins >= 800) nivel = 3;
        else if (coins >= 700) nivel = 4;
        else if (coins >= 600) nivel = 5;
        else if (coins >= 500) nivel = 6;
        else if (coins >= 400) nivel = 7;
        else if (coins >= 300) nivel = 8;
        else if (coins >= 200) nivel = 9;
        else nivel = 100;

    /*
     * COINS NEGATIVOS
     * Quanto mais negativo, pior o título.
     */
    } else {
        tipo = "Perdidos";

        const perdidos = Math.abs(coins);

        if (perdidos >= 1000) nivel = 10;
        else if (perdidos >= 900) nivel = 9;
        else if (perdidos >= 800) nivel = 8;
        else if (perdidos >= 700) nivel = 7;
        else if (perdidos >= 600) nivel = 6;
        else if (perdidos >= 500) nivel = 5;
        else if (perdidos >= 400) nivel = 4;
        else if (perdidos >= 300) nivel = 3;
        else if (perdidos >= 200) nivel = 2;
        else nivel = 10           ;
    }

    const titulo = titulos[tipo]?.[nivel];

    if (!titulo) {
        throw new Error(
            `Título não encontrado para ${tipo} nível ${nivel}.`
        );
    }

    const classificacao =
        tipo === "Achados"
            ? nivel
            : 10 + nivel;

    await run(
        `UPDATE usuarios
         SET titulo = ?
         WHERE id = ?`,
        [titulo, usuarioId]
    );

    return {
        classificacao,
        tipo,
        nivel,
        titulo
    };
},

  //Criar usuarios 

  async create({
      nome,
      email,
      username,
      senha,
      turma,
      perfil,
  }) {
      await ready;

      const emailNormalizado = email.toLowerCase().trim();
      const usernameNormalizado = username.trim().toLowerCase();

      const existente = await get(
          `SELECT id, email, username
          FROM usuarios
          WHERE email = ? OR username = ?
          LIMIT 1`,
          [emailNormalizado, usernameNormalizado]
      );

      if (existente) {
          if (existente.email === emailNormalizado) {
              throw new Error("E-mail já cadastrado");
          }

          if (existente.username === usernameNormalizado) {
              throw new Error("Username já cadastrado");
          }
      }

      const hash = await bcrypt.hash(senha, 10);

      const info = await run(
          `
          INSERT INTO usuarios
          (nome, email, username, senha, turma_id, perfil)
          VALUES (?, ?, ?, ?, ?, ?)
          `,
          [
              nome.trim(),
              emailNormalizado,
              usernameNormalizado,
              hash,
              turma,
              perfil
          ]
      );

      const novoId = info.lastInsertRowid;

      return this.findById(novoId);
  },



  //Atualizar usuarios
  async update(id, { nome, email, turma, username, senha}) {
      await ready;

      const atual = await get(
        'SELECT * FROM usuarios WHERE id = ?',
        [id]
      );


      if (!atual) return null;

      // 📧 EMAIL
      let emailFinal = atual.email;

      if (email && email !== atual.email) {
        const existente = await get(
          'SELECT id FROM usuarios WHERE email = ? AND id != ?',
          [email, id]
        );

        if (existente) {
          throw new Error('E-mail já cadastrado');
        }

        emailFinal = email;
      }

      if (username && username !== atual.username) {
        const existente = await get(
          'SELECT id FROM usuarios WHERE username = ? AND id != ?',
          [username, id]
        );

        if (existente) {
          throw new Error('Username já cadastrado');
        }
      }

      // 🔐 SENHA
      let senhaFinal = atual.senha;

      if (senha) {
        senhaFinal = await bcrypt.hash(senha, 10);
        Sessao.excluirDoUsuario(id)
      }

      // 🔒 GARANTIA ANTI-UNDEFINED (ESSENCIAL)
      const dados = {
        nome: nome ?? atual.nome,
        username: username ?? atual.username,
        email: emailFinal,
        turma: turma,
        senha: senhaFinal
      };

      // 🔄 UPDATE SEGURO (sem undefined)
      await run(`
        UPDATE usuarios SET
          nome       = ?,
          email      = ?,
          turma_id      = ?,
          username   = ?,
          senha      = ?,
          updated_at = datetime('now')
        WHERE id = ?
      `, [
        dados.nome,
        dados.email,
        dados.turma,
        dados.username,
        dados.senha,
        id
      ]);

      // 📝 ATIVIDADE
      const nomeFinal = dados.nome.trim();

      return await this.findById(id);
    },


  async updateTurma(id, {turma_id}) {
    await ready;
    const usuario = await this.findById(id)
    if (turma_id == usuario.turma.id) return null
    run(`UPDATE usuarios SET turma_id = ? WHERE id = ?`, [ turma_id, id ]);
    return await this.findById(id);
  },

  async updatePerfil(id, {perfil}) {
    await ready;
    const usuario = await this.findById(id)
    if (perfil == usuario.perfil) return null
    if (perfil === "Administrador") {
      run(`UPDATE usuarios SET perfil = 'Administrador' WHERE id = ?`, [ id ]);
    }
    else if (perfil === "Usuário") {
      run(`UPDATE usuarios SET perfil = 'Usuário' WHERE id = ?`, [ id ]);
    }
    return await this.findById(id);
  },

  async banirUsuario(id) {
    await ready;
    const usuario = await this.findById(id)
    if (!usuario) throw new Error("Usuário não encontrado")
    run(`UPDATE usuarios SET ativo = '0' WHERE id = ?`, [ id ]);
    
    return await this.findById(id);
  },

  //Deletar usuarios
  async delete(id) {
    await ready;
    const info = run('DELETE FROM usuarios WHERE id = ?', [id]);
    sessao.excluirDoUsuario(id)
    return info.changes > 0;
  },
};

module.exports = Usuario;
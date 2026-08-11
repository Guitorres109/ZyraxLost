import Navbar from "../components/Navbar"
import "../style/pages/Home.css"

function Home() {
    return (
        <>
            <Navbar />

            <main className="home">
                {/* Hero */}
                <section className="hero">
                    <div className="hero-content">
                        <span className="hero-badge">
                            🏫 Achados e Perdidos
                        </span>

                        <h1>
                            Perdeu alguma coisa?
                            <br />
                            <span>Nós podemos ajudar.</span>
                        </h1>

                        <p>
                            Encontre objetos perdidos dentro da escola ou
                            registre algo que você encontrou para ajudar
                            outro aluno.
                        </p>

                        <div className="hero-actions">
                            <button className="btn-primary">
                                🔎 Procurar objeto
                            </button>

                            <button className="btn-secondary">
                                ＋ Registrar achado
                            </button>
                        </div>
                    </div>

                    <div className="hero-illustration">
                        <div className="illustration-card">
                            <div className="illustration-icon">🎒</div>

                            <div>
                                <strong>Mochila encontrada</strong>
                                <span>Biblioteca • Hoje</span>
                            </div>

                            <div className="found-badge">
                                Encontrado
                            </div>
                        </div>

                        <div className="illustration-card small-card">
                            <div className="illustration-icon blue">🔑</div>

                            <div>
                                <strong>Chaves</strong>
                                <span>Pátio • Ontem</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Busca */}
                <section className="search-section">
                    <div className="search-header">
                        <div>
                            <span className="section-label">
                                ENCONTRE SEU OBJETO
                            </span>

                            <h2>O que você está procurando?</h2>
                        </div>
                    </div>

                    <div className="search-box">
                        <span className="search-icon">⌕</span>

                        <input
                            type="text"
                            placeholder="Digite o nome do objeto..."
                        />

                        <button>Buscar</button>
                    </div>

                    <div className="quick-filters">
                        <button>Todos</button>
                        <button>Eletrônicos</button>
                        <button>Material escolar</button>
                        <button>Roupas</button>
                        <button>Acessórios</button>
                        <button>Outros</button>
                    </div>
                </section>

                {/* Ações */}
                <section className="actions-section">
                    <div className="action-card lost">
                        <div className="action-icon">🔍</div>

                        <div>
                            <h3>Perdi um objeto</h3>
                            <p>
                                Consulte os objetos encontrados e veja se
                                alguém encontrou o que você perdeu.
                            </p>

                            <button>
                                Ver objetos encontrados →
                            </button>
                        </div>
                    </div>

                    <div className="action-card found">
                        <div className="action-icon">📦</div>

                        <div>
                            <h3>Encontrei um objeto</h3>
                            <p>
                                Ajude um colega. Cadastre o objeto encontrado
                                e informe onde ele foi entregue.
                            </p>

                            <button>
                                Registrar objeto →
                            </button>
                        </div>
                    </div>
                </section>

                {/* Itens recentes */}
                <section className="recent-section">
                    <div className="section-heading">
                        <div>
                            <span className="section-label">
                                ATUALIZAÇÕES
                            </span>

                            <h2>Objetos encontrados recentemente</h2>
                        </div>

                        <button className="view-all">
                            Ver todos →
                        </button>
                    </div>

                    <div className="items-grid">
                        <article className="item-card">
                            <div className="item-image backpack">
                                🎒
                            </div>

                            <div className="item-info">
                                <span className="item-category">
                                    Material escolar
                                </span>

                                <h3>Mochila preta</h3>

                                <p>
                                    Encontrada na biblioteca
                                </p>

                                <div className="item-footer">
                                    <span>Hoje, 09:20</span>

                                    <span className="status">
                                        Encontrado
                                    </span>
                                </div>
                            </div>
                        </article>

                        <article className="item-card">
                            <div className="item-image keys">
                                🔑
                            </div>

                            <div className="item-info">
                                <span className="item-category">
                                    Acessórios
                                </span>

                                <h3>Chaveiro com 3 chaves</h3>

                                <p>
                                    Encontrado no pátio
                                </p>

                                <div className="item-footer">
                                    <span>Ontem, 15:40</span>

                                    <span className="status">
                                        Encontrado
                                    </span>
                                </div>
                            </div>
                        </article>

                        <article className="item-card">
                            <div className="item-image bottle">
                                🧴
                            </div>

                            <div className="item-info">
                                <span className="item-category">
                                    Outros
                                </span>

                                <h3>Garrafa azul</h3>

                                <p>
                                    Encontrada na quadra
                                </p>

                                <div className="item-footer">
                                    <span>Ontem, 11:15</span>

                                    <span className="status">
                                        Encontrado
                                    </span>
                                </div>
                            </div>
                        </article>
                    </div>
                </section>

                {/* Como funciona */}
                <section className="how-section">
                    <div className="section-heading centered">
                        <span className="section-label">
                            SIMPLES E RÁPIDO
                        </span>

                        <h2>Como funciona?</h2>

                        <p>
                            Recuperar seu objeto ficou muito mais fácil.
                        </p>
                    </div>

                    <div className="steps">
                        <div className="step">
                            <div className="step-number">01</div>

                            <div>
                                <h3>Procure</h3>
                                <p>
                                    Pesquise pelo objeto que você perdeu
                                    usando a busca ou as categorias.
                                </p>
                            </div>
                        </div>

                        <div className="step">
                            <div className="step-number">02</div>

                            <div>
                                <h3>Confira</h3>
                                <p>
                                    Veja as informações e o local onde o
                                    objeto foi encontrado.
                                </p>
                            </div>
                        </div>

                        <div className="step">
                            <div className="step-number">03</div>

                            <div>
                                <h3>Recupere</h3>
                                <p>
                                    Entre em contato com a escola e recupere
                                    seu objeto.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    )
}

export default Home

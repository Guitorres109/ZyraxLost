import "../../style/components/Footer.css";
import { Link } from "react-router-dom";

export default function Footer() {
    const ano = new Date().getFullYear();

    return (
        <footer>
            <div className="footer-content">
                <img
                    className="footer-logo"
                    src="/Logo-Zyrax-(dark).svg"
                    alt="Zyrax Lost"
                />

                <p>
                    &copy; {ano} Zyrax Lost — Todos os direitos reservados.
                </p>

                <Link
                    className="footer-link"
                    to="/politica-de-privacidade"
                >
                    Política de privacidade
                </Link>
                
                <section className="about-project">
                    <div className="about-project-header">
                        <p>
                            O ZyraxLost nasceu durante um Ideathon, como uma proposta
                            inovadora para facilitar a localização e a devolução de
                            objetos perdidos. A ideia conquistou o primeiro lugar
                            na competição e, posteriormente, ganhou vida como
                            Projeto Integrador de Conclusão de Curso da turma
                            DSI2 SESI 2026.

                            Desenvolvido inteiramente por estudantes, o sistema
                            representa o esforço, a criatividade e a dedicação
                            de uma equipe comprometida em transformar uma ideia
                            em uma solução real.
                        </p>
                    </div>

                    <div className="development-by">

                        <div className="development-group">
                            <div className="development-group-header">
                                <span className="development-icon"><i class="bi bi-lightbulb-fill"></i></span>
                                <div>
                                    <h3>Idealizadores</h3>
                                    <p>Quem deu vida à ideia</p>
                                </div>
                            </div>

                            <ul>
                                <li>Ana Carolina Denobi</li>
                                <li>Felipe Santos</li>
                                <li>Guilherme Torres</li>
                                <li>Raphaela Felix</li>
                            </ul>
                        </div>

                        <div className="development-group">
                            <div className="development-group-header">
                                <span className="development-icon"><i class="bi bi-laptop"></i></span>
                                <div>
                                    <h3>Desenvolvedores</h3>
                                    <p>Quem transformou a ideia em realidade</p>
                                </div>
                            </div>

                            <ul>
                                <li>Guilherme Torres <a href="https://www.linkedin.com/in/guibtorres/" target="_blank" rel="noopener noreferrer"><i class="bi bi-linkedin"></i></a> <a href="https://github.com/Guitorres109" target="_blank" rel="noopener noreferrer"><i class="bi bi-github"></i></a></li>
                                <li>João Pedro <a href="https://www.linkedin.com/in/jo%C3%A3o-pedro-nascimento-ferreira-4a27bb39a/" target="_blank" rel="noopener noreferrer"><i class="bi bi-linkedin"></i></a> <a href="https://github.com/joaozinhotx" target="_blank" rel="noopener noreferrer"><i class="bi bi-github"></i></a></li>
                                <li>Pietro Pardim <a href="https://www.linkedin.com/in/pietro-pardim-vieira77/" target="_blank" rel="noopener noreferrer"><i class="bi bi-linkedin"></i></a> <a href="https://github.com/pietroxz777" target="_blank" rel="noopener noreferrer"><i class="bi bi-github"></i></a></li>
                                <li>Nicolas Tordino <a href="https://www.linkedin.com/404/?_l=pt_BR" target="_blank" rel="noopener noreferrer"><i class="bi bi-linkedin"></i></a> <a href="https://github.com/nttordino" target="_blank" rel="noopener noreferrer"><i class="bi bi-github"></i></a></li>
                            </ul>
                        </div>

                    </div>

                    <div className="about-project-footer">
                        <span>DSI2 SESI</span>
                        <span>•</span>
                        <span>Projeto Integrador 2026</span>
                    </div>
                    <p style={{marginTop: 15}}>Docentes: Eduardo Falabella e Willian Belarmino</p>
                </section>
            </div>
        </footer>
    );
}
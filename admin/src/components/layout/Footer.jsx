import "../../style/layout/Footer.css";

function Footer() {
    return (
        <footer className="system-footer">
            <div className="system-footer-content">
                <i className="bi bi-shield-check"></i>

                <p>
                    <span>Atenção:</span> Todas as ações realizadas pelos usuários
                    neste sistema são monitoradas e registradas pelos administradores,
                    com o objetivo de garantir a segurança, a transparência e o correto
                    funcionamento da plataforma. Essas informações podem ser
                    consultadas para fins de auditoria, identificação de atividades
                    suspeitas e acompanhamento das operações realizadas no sistema.
                </p>
            </div>
        </footer>
    );
}

export default Footer;
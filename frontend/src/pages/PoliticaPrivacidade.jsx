import "../style/pages/PoliticaPrivacidade.css";
import { Helmet } from "react-helmet-async";

export default function PoliticaPrivacidade() {
    return (<>
        <Helmet>
            <title>
                {`Zyrax Lost | Politica de Privacidade`}
            </title>
        
            <meta
                name="description"
                content={`Politica de privacidade - Zyrax Lost`}
            />
        </Helmet>
        <main className="privacy-page">
            
            <section className="privacy-header">
                <div className="privacy-header-content">
                    <div className="privacy-header-images">
                        <img id="logo-hero" src="/Zyrax-Lost-Logo-2.png" alt="" />
                    </div>
                    <h1>Política de Privacidade</h1>

                    <p>
                        Esta Política de Privacidade explica como o Zyrax Lost
                        coleta, utiliza, armazena e protege as informações
                        fornecidas pelos usuários durante a utilização da
                        plataforma.
                    </p>

                    <span className="privacy-updated">
                        Última atualização: 19 de outubro de 2026
                    </span>
                </div>
            </section>

            <section className="privacy-content">
                <article className="privacy-card">
                    <div className="privacy-section">

                        <div>
                            <h2>Sobre o Zyrax Lost</h2>

                            <p>
                                O Zyrax Lost é uma plataforma destinada ao registro,
                                consulta e recuperação de itens perdidos ou
                                encontrados no ambiente escolar.
                            </p>

                            <p>
                                A plataforma permite que usuários cadastrados
                                publiquem informações sobre objetos que
                                perderam ou encontraram, facilitando a
                                identificação e a devolução desses itens aos
                                seus respectivos proprietários.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Dados coletados</h2>

                            <p>
                                Para a criação e utilização de uma conta, o
                                Zyrax Lost poderá coletar os seguintes dados:
                            </p>

                            <ul>
                                <li>Endereço de e-mail;</li>
                                <li>Senha de acesso;</li>
                                <li>Nome de usuário;</li>
                                <li>Turma ou identificação escolar.</li>
                            </ul>

                            <p>
                                Ao publicar um item perdido ou encontrado,
                                também poderão ser coletadas informações
                                relacionadas ao objeto, incluindo:
                            </p>

                            <ul>
                                <li>Fotografia do item;</li>
                                <li>Nome do item;</li>
                                <li>Descrição do item;</li>
                                <li>Data em que o item foi perdido ou encontrado;</li>
                                <li>Local aproximado onde o item foi perdido ou encontrado.</li>
                            </ul>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Cookies e autenticação</h2>

                            <p>
                                O Zyrax Lost utiliza cookies relacionados à autenticação para permitir
                                que o usuário permaneça conectado à sua conta e possa acessar
                                recursos que exigem login.
                            </p>

                            <p>
                                Esses cookies podem armazenar identificadores necessários para
                                manter a sessão autenticada e reconhecer o usuário durante sua
                                navegação pela plataforma. Eles não têm como finalidade exibir
                                anúncios personalizados ou realizar rastreamento para fins
                                publicitários.
                            </p>

                            <p>
                                Os cookies de autenticação podem permanecer armazenados pelo
                                período necessário para manter a sessão ativa, conforme as regras
                                de segurança e funcionamento do Zyrax Lost. O usuário também pode
                                encerrar sua sessão por meio da opção de sair da conta.
                            </p>

                            <p>
                                Caso os cookies necessários para autenticação sejam bloqueados ou
                                desativados no navegador, algumas funcionalidades do Zyrax Lost,
                                especialmente aquelas que exigem login, poderão não funcionar
                                corretamente.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Como utilizamos seus dados</h2>

                            <p>
                                Os dados coletados são utilizados para permitir
                                o funcionamento da plataforma e oferecer seus
                                recursos principais.
                            </p>

                            <ul>
                                <li>
                                    Criar e autenticar a conta do usuário;
                                </li>
                                <li>
                                    Identificar o responsável por uma
                                    publicação;
                                </li>
                                <li>
                                    Exibir informações necessárias para a
                                    identificação de itens;
                                </li>
                                <li>
                                    Facilitar a comunicação e o processo de
                                    recuperação de objetos;
                                </li>
                                <li>
                                    Relacionar itens perdidos e encontrados;
                                </li>
                                <li>
                                    Detectar possíveis correspondências entre
                                    itens publicados;
                                </li>
                                <li>
                                    Garantir a segurança e o funcionamento
                                    adequado da plataforma.
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Publicação de itens</h2>

                            <p>
                                Ao publicar um item perdido ou encontrado, o
                                usuário reconhece que as informações fornecidas
                                poderão ser exibidas para outros usuários da
                                plataforma, quando necessário para auxiliar na
                                identificação do objeto.
                            </p>

                            <p>
                                O usuário é responsável por garantir que as
                                informações fornecidas sejam verdadeiras,
                                adequadas e não contenham informações pessoais
                                desnecessárias de terceiros.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Vinculação do perfil aos itens</h2>

                            <p>
                                Cada publicação de item perdido ou encontrado
                                poderá ficar vinculada ao perfil do usuário
                                responsável por seu cadastro.
                            </p>

                            <p>
                                Essa vinculação permite identificar quem
                                registrou o item e auxilia na organização do
                                processo de devolução. Algumas informações do
                                perfil poderão ser exibidas conforme as
                                funcionalidades disponíveis na plataforma.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Retirada e devolução dos itens</h2>

                            <p>
                                Para aumentar a segurança do processo de
                                devolução, a retirada de um item poderá ser
                                realizada mediante um token de confirmação.
                            </p>

                            <p>
                                O token poderá ser disponibilizado por um
                                administrador responsável pela plataforma ou
                                gerado/disponibilizado quando o sistema
                                identificar uma possível correspondência entre
                                um item perdido e um item encontrado.
                            </p>

                            <p>
                                O token deve ser utilizado exclusivamente para
                                a finalidade de confirmar a retirada do item.
                                O usuário não deve compartilhar o token com
                                pessoas que não estejam envolvidas no processo
                                de devolução.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Sistema de similaridade</h2>

                            <p>
                                O Zyrax Lost poderá utilizar mecanismos automatizados
                                para comparar informações de itens perdidos e
                                encontrados, buscando identificar possíveis
                                correspondências.
                            </p>

                            <p>
                                Essa análise pode considerar informações como
                                nome, descrição, categoria, local, data e
                                características fornecidas nas publicações.
                            </p>

                            <p>
                                Uma correspondência identificada pelo sistema
                                representa apenas uma possibilidade de relação
                                entre os itens e não substitui a confirmação
                                necessária para a devolução.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Proteção das senhas</h2>

                            <p>
                                A senha utilizada para acessar a conta é uma
                                informação pessoal e não deve ser compartilhada
                                com outras pessoas.
                            </p>

                            <p>
                                O Zyrax Lost deverá adotar medidas técnicas
                                apropriadas para proteger as credenciais dos
                                usuários e reduzir riscos de acesso não
                                autorizado.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Compartilhamento de informações</h2>

                            <p>
                                Os dados dos usuários não serão disponibilizados
                                publicamente além do necessário para o
                                funcionamento das funcionalidades da plataforma.
                            </p>

                            <p>
                                Informações poderão ser acessadas por
                                administradores autorizados quando necessário
                                para a administração do sistema, moderação de
                                publicações, segurança ou processo de
                                devolução dos itens.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Responsabilidade do usuário</h2>

                            <p>
                                O usuário é responsável pelas informações que
                                fornece ao Zyrax Lost e deve evitar publicar dados
                                pessoais de terceiros sem autorização.
                            </p>

                            <p>
                                Também é responsabilidade do usuário manter
                                seus dados de acesso protegidos e comunicar
                                qualquer suspeita de acesso indevido à sua
                                conta.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Exclusão e alteração de dados</h2>

                            <p>
                                O usuário poderá solicitar a correção de
                                informações pessoais incorretas ou a exclusão
                                de sua conta, observadas as necessidades
                                técnicas, legais e administrativas relacionadas
                                ao funcionamento da plataforma.
                            </p>

                            <p>
                                A exclusão de uma conta poderá afetar
                                publicações e informações vinculadas a ela,
                                conforme as regras de funcionamento do Zyrax Lost.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Segurança das informações</h2>

                            <p>
                                O Zyrax Lost busca utilizar medidas de segurança
                                compatíveis com a natureza das informações
                                tratadas, visando evitar acesso não autorizado,
                                alteração, divulgação ou destruição indevida
                                dos dados.
                            </p>

                            <p>
                                Apesar das medidas de segurança adotadas,
                                nenhum sistema conectado à internet pode
                                garantir segurança absoluta.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section">

                        <div>
                            <h2>Alterações nesta política</h2>

                            <p>
                                Esta Política de Privacidade poderá ser
                                atualizada para refletir alterações nas
                                funcionalidades do Zyrax Lost, nos procedimentos
                                de tratamento de dados ou nas exigências
                                aplicáveis.
                            </p>

                            <p>
                                Quando houver alterações relevantes, uma nova
                                versão poderá ser disponibilizada na própria
                                plataforma.
                            </p>
                        </div>
                    </div>

                    <div className="privacy-section privacy-contact">

                        <div>
                            <h2>Contato</h2>

                            <p>
                                Caso tenha dúvidas, solicitações ou preocupações
                                relacionadas ao tratamento de dados pessoais,
                                o usuário poderá entrar em contato com a equipe
                                responsável pelo Zyrax Lost por meio da Secretaria escolar.
                            </p>
                        </div>
                    </div>

                    {/* <div className="privacy-footer">
                        <div className="privacy-footer-icon">
                            🔒
                        </div>

                        <div>
                            <strong>Seus dados importam.</strong>
                            <p>
                                O Zyrax busca manter suas informações protegidas
                                e utilizá-las apenas para oferecer uma
                                experiência segura de localização e devolução
                                de itens.
                            </p>
                        </div>
                    </div> */}
                </article>
            </section>
        </main>
    </>);
}
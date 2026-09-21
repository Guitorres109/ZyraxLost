import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../style/pages/Retirada.css";


export default function Retirada() {
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  // URL da sua API
  const API_URL = "http://localhost:3000/api";

  useEffect(() => {
    async function buscarItem() {
      try {
        setLoading(true);
        setErro("");

        // Busca o item pelo ID
        const response = await fetch(
          `${API_URL}/itens-encontrados/id/${id}`
        );

        if (!response.ok) {
          throw new Error("Item não encontrado");
        }

        const data = await response.json();

        setItem(data);

      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar o item.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      buscarItem();
    }
  }, [id]);

  if (loading) {
    return (
      <div>
        <h2>Carregando...</h2>
      </div>
    );
  }

  if (erro) {
    return (
      <div>
        <h2>Erro</h2>
        <p>{erro}</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div>
        <h2>Item não encontrado</h2>
      </div>
    );
  }

  return (
    <div className="retirada">
    <div className="retirada-container">

        <header className="retirada-header">
            <span className="retirada-eyebrow">
                Retirada
            </span>

            <h1>Retire seu item</h1>

            <p>
                Confira as informações abaixo e apresente
                o QR Code para realizar a retirada.
            </p>
        </header>

        <div className="retirada-card">

            <section className="retirada-qrcode">

                <h2>QR Code para retirada</h2>

                <p>
                    Apresente este QR Code para retirar do item.
                </p>

                <div className="retirada-qrcode-box">
                    <img
                        src={`${API_URL}/itens-encontrados/retirar/qrcode/${id}`}
                        alt="QR Code para retirada"
                    />
                </div>

            </section>

            <div className="retirada-aviso">
                <i class="bi bi-info-circle-fill"></i>
                <span>
                    Mantenha este QR Code disponível durante
                    a retirada. Ele é utilizado para identificar
                    o item e confirmar a entrega.
                </span>
            </div>

            <section className="retirada-item">

                <div className="retirada-item-header">
                    <span>Item encontrado</span>
                    <h2>{item.titulo}</h2>
                </div>

                <div className="retirada-info-grid">

                    <div className="retirada-info">
                        <span className="retirada-info-label">
                            Categoria
                        </span>

                        <span className="retirada-info-value">
                            {item.categoria}
                        </span>
                    </div>

                    <div className="retirada-info">
                        <span className="retirada-info-label">
                            Local
                        </span>

                        <span className="retirada-info-value">
                            {item.local}
                        </span>
                    </div>

                    <div className="retirada-info retirada-info-full">
                        <span className="retirada-info-label">
                            Descrição
                        </span>

                        <span className="retirada-info-value">
                            {item.descricao}
                        </span>
                    </div>

                </div>

            </section>
        </div>
    </div>
</div>
  );
}

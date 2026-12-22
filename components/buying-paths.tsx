import Link from "@/components/site-link";
import { MessageCircle, ShoppingBag, UserPlus } from "lucide-react";
import { attendanceUrl } from "@/lib/attendance";
import { arcoContact } from "@/lib/catalog-data";

export function BuyingPaths() {
  return (
    <section className="buying-paths" id="como-comprar" aria-labelledby="buying-paths-title">
      <div className="page-shell">
        <div className="buying-paths-heading">
          <p className="section-eyebrow">Para lojistas</p>
          <h2 id="buying-paths-title">Como comprar com a ARCO</h2>
          <p>Já compra com a ARCO, quer começar ou precisa de ajuda para escolher os produtos?</p>
        </div>
        <div className="buying-paths-grid">
          <article>
            <ShoppingBag aria-hidden="true" />
            <h3>Já tenho acesso</h3>
            <p>Entre na loja B2B para ver preços, condições e montar seu pedido.</p>
            <a href={arcoContact.orderPlatformUrl} target="_blank" rel="noopener noreferrer">Entrar na loja B2B</a>
          </article>
          <article>
            <UserPlus aria-hidden="true" />
            <h3>Quero comprar pela primeira vez</h3>
            <p>Solicite o cadastro do seu CNPJ na loja B2B. Aguarde a confirmação para consultar preços e fazer pedidos.</p>
            <a href={arcoContact.registrationUrl} target="_blank" rel="noopener noreferrer">Solicitar acesso</a>
          </article>
          <article>
            <MessageCircle aria-hidden="true" />
            <h3>Preciso de ajuda com o mix</h3>
            <p>Conte o que já vende e o espaço que tem. A gente ajuda a escolher os produtos para começar ou repor.</p>
            <Link href={attendanceUrl("mix")}>Pedir orientação</Link>
          </article>
        </div>
      </div>
    </section>
  );
}

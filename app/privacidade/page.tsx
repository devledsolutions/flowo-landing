import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { LEGAL_ENTITY, LEGAL_UPDATED_AT } from "@/lib/legal-identity";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Política de Privacidade",
  description:
    "Como a Flowo coleta, utiliza, compartilha, protege e elimina dados pessoais em conformidade com a LGPD.",
  path: "/privacidade",
});

const externalLinkClass = "underline underline-offset-4";

const sections: LegalSection[] = [
  {
    id: "agentes-de-tratamento",
    title: "Quem participa do tratamento",
    content: (
      <>
        <p>
          A Flowo é um produto operado por <strong>{LEGAL_ENTITY.name}</strong>,
          inscrita no CNPJ sob nº <strong>{LEGAL_ENTITY.taxId}</strong>, com sede
          em {LEGAL_ENTITY.address}.
        </p>
        <p>
          Para dados da própria barbearia, usuários da conta, visitantes,
          candidatos e contatos comerciais, a Devled normalmente atua como
          controladora. Para dados de clientes tratados por instrução da
          barbearia (como cadastro, agenda, conversa e pagamento), a barbearia
          normalmente define as finalidades e atua como controladora, enquanto a
          Devled opera a plataforma Flowo em seu nome. A função exata depende do
          contexto e do contrato aplicável.
        </p>
      </>
    ),
  },
  {
    id: "dados-tratados",
    title: "Dados que podemos tratar",
    content: (
      <>
        <ul>
          <li>identificação, contato, autenticação, função e vínculo;</li>
          <li>
            dados do negócio, serviços, profissionais, horários, clientes e
            preferências;
          </li>
          <li>
            agendamentos, comandas, pagamentos, repasses, documentos fiscais e
            histórico operacional;
          </li>
          <li>
            mensagens e mídias enviadas pelos canais conectados, quando
            necessárias ao atendimento;
          </li>
          <li>
            identificadores da conta WhatsApp Business, número comercial,
            modelos e eventos de envio, entrega, leitura e falha;
          </li>
          <li>
            dispositivo, endereço IP, logs, eventos de segurança e uso do
            produto;
          </li>
          <li>pedidos de suporte, candidatura comercial e pesquisas.</li>
        </ul>
        <p>
          Testes controlados usam dados fictícios ou destinatários autorizados e
          ficam restritos a organizações identificadas para essa finalidade.
          Não utilizamos dados de clientes reais em testes sem uma
          finalidade, autorização e proteção compatíveis.
        </p>
      </>
    ),
  },
  {
    id: "finalidades-e-bases",
    title: "Para que e com qual fundamento",
    content: (
      <>
        <p>
          Tratamos dados para fornecer e proteger o serviço, autenticar usuários,
          executar agenda e atendimento, processar cobranças, integrar
          provedores, prestar suporte, cumprir obrigações legais, prevenir fraude
          e medir a operação.
        </p>
        <p>
          Conforme o contexto, o tratamento pode se apoiar na execução de
          contrato ou procedimentos preliminares, cumprimento de obrigação legal
          ou regulatória, exercício regular de direitos, legítimo interesse com
          salvaguardas, proteção ao crédito ou consentimento quando exigido. A
          barbearia é responsável por definir e comunicar a base adequada para
          os dados que insere e as mensagens que envia aos seus clientes.
        </p>
      </>
    ),
  },
  {
    id: "ia-e-automacao",
    title: "Inteligência artificial e automação",
    content: (
      <>
        <p>
          A Flowo pode interpretar mensagens, consultar dados autorizados e
          sugerir ou executar ações dentro das permissões da conta. A plataforma
          registra resultado, correção e intervenção humana nos fluxos medidos.
          Ações financeiras, destrutivas, sensíveis ou incertas devem observar
          confirmações e controles humanos previstos no produto.
        </p>
        <p>
          O titular pode pedir informações e, quando a lei aplicar, revisão de
          decisões tomadas unicamente por tratamento automatizado que afetem
          seus interesses.
        </p>
        <p>
          A barbearia pode, por escolha própria, usar um assistente de IA de
          terceiros com as ferramentas do site da Flowo, para consultar planos,
          fazer cálculos ou pedir contato. Nesse caso, o que ela escreve no
          assistente e o que as ferramentas mostram vão para o provedor desse
          assistente, na conta da própria barbearia, e seguem as regras desse
          provedor. A Flowo não controla esse provedor. Antes de enviar um pedido
          de contato ou de material, o site mostra os dados na página e só
          envia depois que a pessoa clicar em “Autorizar e enviar”. Contamos quantas vezes cada ferramenta é usada, sem
          identificar quem usou.
        </p>
      </>
    ),
  },
  {
    id: "compartilhamento",
    title: "Compartilhamento e operadores",
    content: (
      <>
        <p>
          Compartilhamos apenas o necessário com fornecedores de infraestrutura,
          autenticação, mensagens, IA, e-mail, calendário, pagamentos, emissão
          fiscal, monitoramento e análise. Cada integração depende da
          configuração da conta. Também podemos compartilhar dados para cumprir
          lei, ordem válida, defender direitos ou lidar com incidente.
        </p>
        <p>
          Assistentes de IA que a barbearia escolhe usar com as ferramentas do
          site não são operadores da Flowo. Os dados que ela informa a esses
          assistentes ficam com o provedor escolhido, na conta dela.
        </p>
        <p>
          Página pública da barbearia: quando a barbearia mantém sua página
          pública ativa na Flowo, as avaliações dos clientes aparecem nela com a
          nota, o comentário, a resposta da barbearia e o primeiro nome de quem
          avaliou. Telefone, sobrenome e histórico de atendimentos não aparecem.
          A barbearia pode ocultar uma avaliação.
        </p>
        <p>Entre os principais operadores utilizados atualmente estão:</p>
        <ul>
          <li>
            <strong>Meta Platforms / WhatsApp:</strong> responsável pela
            WhatsApp Business Platform, conta comercial, análises de nome de
            exibição e modelos e transporte do canal. Pode receber
            identificadores da empresa e da conta, números, modelos, mensagens,
            mídias e dados de entrega. Consulte os{" "}
            <a
              className={externalLinkClass}
              href="https://www.whatsapp.com/legal/business-terms"
              target="_blank"
              rel="noreferrer"
            >
              Termos do WhatsApp Business
            </a>{" "}
            e a{" "}
            <a
              className={externalLinkClass}
              href="https://www.whatsapp.com/legal/privacy-policy"
              target="_blank"
              rel="noreferrer"
            >
              Política de Privacidade do WhatsApp
            </a>
            .
          </li>
          <li>
            <strong>Meta Platforms / ferramentas de publicidade:</strong> com
            autorização de cookies de marketing, o site pode enviar eventos de
            visita e conversão pelo Pixel e pela API de Conversões. Para
            mensurar e evitar eventos duplicados, podem ser processados URL,
            identificadores de clique e navegador, endereço IP, dados técnicos
            do dispositivo e versões criptográficas irreversíveis do contato
            informado voluntariamente. A recusa não impede baixar materiais,
            pedir contato ou criar uma conta. Quando você começa uma conversa
            com a Flowo no WhatsApp a partir de um anúncio da Meta, informamos
            à Meta, para medir o resultado desse anúncio, o código do clique
            que a própria Meta envia e a etapa alcançada (conversa iniciada,
            interesse confirmado, link de pagamento criado ou contratação, com
            o valor do plano). Esse envio não inclui nome, telefone, e-mail nem
            o conteúdo das mensagens e não depende dos cookies do site. Ele
            para quando você responde SAIR.
          </li>
          <li>
            <strong>YCloud:</strong> provedora técnica e suboperadora utilizada
            atualmente para conectar e administrar números, contas, modelos e
            tráfego do WhatsApp em nome da Flowo. Pode processar identificadores
            da conta e do negócio, contatos, números, modelos, mensagens, mídias,
            conversas, estados de entrega e registros técnicos necessários à
            operação e ao suporte. Consulte a{" "}
            <a
              className={externalLinkClass}
              href="https://www.ycloud.com/privacy-policy"
              target="_blank"
              rel="noreferrer"
            >
              Política de Privacidade da YCloud
            </a>
            .
          </li>
          <li>
            <strong>Twilio Segment:</strong> usado, após autorização de
            cookies analíticos, para medir páginas, origem de campanha,
            interações, cadastro e onboarding. Pode processar identificadores
            técnicos, dados de dispositivo e eventos de uso. Nome e contato só
            são associados quando a pessoa envia voluntariamente um formulário
            ou cria uma conta.
          </li>
          <li>
            <strong>PostHog:</strong> usado para medir uso e para gravar a
            navegação no site e no painel web após a autorização de análise.
            Sem essa autorização, conta apenas as páginas vistas no site, sem
            cookies, como descrito em “Cookies, métricas e comunicações”.
            A gravação registra telas, cliques, rolagem e conteúdo exibido ou
            preenchido, que pode incluir nomes, contatos e informações do
            atendimento. Campos de senha, códigos de acesso, credenciais e
            dados de cartão são excluídos da gravação. Não gravamos corpos de
            requisições nem seus cabeçalhos. Você pode retirar a autorização
            nas preferências de cookies e solicitar a exclusão das gravações
            pelo canal de contato desta política.
          </li>
          <li>
            <strong>Resend:</strong> usado para e-mails operacionais e,
            separadamente, para comunicações de marketing quando a pessoa
            fornece um e-mail e marca o opt-in opcional. O aceite necessário
            para responder a um pedido de contato ou entregar um material não
            inscreve automaticamente a pessoa em marketing. O descadastro e as
            preferências podem ser alterados pelos links presentes nos e-mails.
          </li>
          <li>
            <strong>Clerk:</strong> autenticação e gestão de contas de acesso.
            Processa nome, e-mail, credenciais, sessões e registros de login das
            pessoas que entram no painel e no aplicativo.
          </li>
          <li>
            <strong>Convex:</strong> banco de dados e execução do backend.
            Armazena os dados operacionais da barbearia, incluindo cadastro de
            clientes, agenda, comandas, mensagens e histórico.
          </li>
          <li>
            <strong>Vercel:</strong> hospedagem do site e do painel, e roteamento
            das chamadas de inteligência artificial. Processa endereço IP, dados
            técnicos de requisição e logs de acesso.
          </li>
          <li>
            <strong>Provedores de inteligência artificial:</strong> a
            interpretação de mensagens, a leitura de imagens e a geração de
            respostas usam modelos de terceiros, hoje da OpenAI, da DeepSeek e
            do Google (Gemini), acessados pelo roteamento da Vercel. O conteúdo
            necessário à resposta, que pode incluir a mensagem do cliente, o
            nome, o telefone e o contexto do agendamento, é enviado a esses
            provedores no momento do atendimento. A transcrição de áudios e as
            respostas em áudio usam modelos da OpenAI pelo mesmo roteamento, e
            a voz das ligações de venda usa ElevenLabs. Esses provedores estão
            fora do Brasil, e a transferência observa o item sobre
            transferência internacional abaixo.
          </li>
          <li>
            <strong>Asaas:</strong> processamento de pagamentos, cobrança por
            PIX e cartão, recebimento e repasse. Processa dados de cobrança,
            identificação do recebedor e informações necessárias à liquidação.
          </li>
          <li>
            <strong>Focus NFe:</strong> emissão de documentos fiscais. Processa
            os dados exigidos pela legislação fiscal, incluindo identificação do
            tomador do serviço quando informada.
          </li>
          <li>
            <strong>RevenueCat:</strong> controle de assinaturas contratadas na
            App Store e no Google Play. Processa identificadores de compra e
            estado da assinatura.
          </li>
          <li>
            <strong>Google e Microsoft:</strong> sincronização de agenda quando
            a barbearia conecta um calendário, e serviços de mapa e endereço.
            Processam os dados de agendamento que a própria conta autoriza a
            sincronizar.
          </li>
          <li>
            <strong>Convex:</strong> persistência, sincronização e controle de
            acesso às operações do aplicativo. Processa identificadores técnicos
            temporários quando necessário para proteger as rotas públicas.
          </li>
          <li>
            <strong>SMSDev:</strong> usado para transportar SMS no Brasil. SMS
            de novidades e convites da própria Flowo só é enviado quando a
            pessoa marca o opt-in específico para esse canal. O consentimento
            para e-mail não autoriza SMS. A pessoa pode revogar a autorização
            respondendo SAIR ou solicitando o cancelamento à Flowo.
          </li>
        </ul>
        <p>
          A Flowo pode substituir ou adicionar suboperadores equivalentes,
          mantendo salvaguardas contratuais e atualizando esta política quando a
          mudança for relevante. Isso não altera quem presta suporte ou cobra o
          cliente.
        </p>
        <p>
          Parte desses fornecedores processa dados fora do Brasil, entre eles os
          provedores de inteligência artificial, de autenticação, de banco de
          dados, de hospedagem e de mensagens. Nesses casos, adotamos os
          mecanismos de transferência e proteção exigidos pela legislação
          aplicável, e o tratamento se limita ao necessário para prestar o
          serviço contratado.
        </p>
      </>
    ),
  },
  {
    id: "retencao-e-eliminacao",
    title: "Retenção, exportação e eliminação",
    content: (
      <>
        <p>
          Conservamos dados enquanto necessários ao serviço, segurança,
          auditoria, prevenção de fraude e prazos legais ou contratuais. Depois,
          eliminamos ou anonimizamos quando não existir outra base de retenção.
          Registros financeiros, fiscais e de segurança podem precisar ser
          preservados.
        </p>
        <p>
          O usuário pode iniciar a exclusão pelo aplicativo ou seguir a página
          pública de{" "}
          <Link className={externalLinkClass} href="/exclusao-de-dados">
            Exclusão de Conta e Dados
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "seguranca",
    title: "Segurança e incidentes",
    content: (
      <p>
        Aplicamos controles de acesso por função, isolamento entre organizações,
        autenticação, registros de auditoria, proteção de segredos, conferência de
        webhooks, idempotência e monitoramento. Nenhum sistema é infalível.
        Eventos relevantes são investigados e comunicados aos envolvidos e às
        autoridades quando a legislação exigir.
      </p>
    ),
  },
  {
    id: "direitos",
    title: "Direitos do titular",
    content: (
      <>
        <p>
          Conforme a LGPD e o contexto, você pode solicitar confirmação e
          acesso, correção, informação sobre compartilhamento, anonimização,
          bloqueio ou eliminação, portabilidade, oposição, revogação de
          consentimento e revisão de decisão automatizada. Alguns pedidos podem
          ser limitados por obrigação legal, segredo comercial, segurança ou
          necessidade de manter registros.
        </p>
        <p>
          Para exercer um direito, escreva para{" "}
          <a
            className={externalLinkClass}
            href={`mailto:${LEGAL_ENTITY.privacyEmail}?subject=Privacidade%20e%20dados%20pessoais`}
          >
            {LEGAL_ENTITY.privacyEmail}
          </a>
          . Podemos pedir informações razoáveis para confirmar sua identidade e
          encaminhar o pedido à barbearia quando ela for a controladora.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies, métricas e comunicações",
    content: (
      <>
        <p>
          O site e os aplicativos usam armazenamento essencial para sessão,
          segurança e preferências. Cookies de análise e de publicidade só são
          ativados depois da sua escolha no aviso de cookies e podem ser
          recusados ou retirados nas preferências.
        </p>
        <p>
          Se você recusar os cookies de análise ou não responder ao aviso,
          contamos apenas as páginas vistas no site, sem cookies e sem gravar
          nada no seu aparelho. O PostHog agrupa essas visitas com um código
          calculado a partir do endereço IP e do navegador, combinado com um
          valor que muda todo dia e é descartado depois. Esse código não
          identifica você nem liga visitas de dias diferentes. Não há gravação
          de navegação, cliques ou formulários nesse modo.
        </p>
        <p>
          A gravação de navegação no site e no painel web também depende da
          autorização de análise. O conteúdo comum não é mascarado; senhas,
          códigos de acesso, credenciais e dados de cartão ficam excluídos.
          A retirada da autorização interrompe novas gravações. O registro
          técnico de erros, sem conteúdo de formulários e com remoção de dados
          sensíveis, é separado dessa gravação e nos ajuda a corrigir defeitos.
        </p>
        <p>
          Podemos manter a primeira origem de campanha durante a sessão para
          atribuir um pedido de contato e, com autorização analítica, por
          período limitado para entender conversão entre o site e a criação da
          conta. Identificadores de clique recebidos da plataforma do anúncio
          podem acompanhar essa origem. Comunicações promocionais, incluindo A
          Semana da Barbearia, exigem opt-in do canal e permitem descadastro;
          mensagens transacionais podem continuar quando necessárias ao
          serviço.
        </p>
        <p>
          Cookies de publicidade são independentes do opt-in de e-mail e SMS.
          Eles só são ativados quando a categoria de marketing é aceita. A
          mesma escolha vale entre o site e o painel da Flowo e pode ser
          alterada a qualquer momento em “Preferências de cookies”.
        </p>
      </>
    ),
  },
  {
    id: "contato-e-atualizacoes",
    title: "Contato, referências e atualizações",
    content: (
      <>
        <p>
          {LEGAL_ENTITY.name}, CNPJ {LEGAL_ENTITY.taxId}
          <br />
          {LEGAL_ENTITY.address}
          <br />
          Contato de privacidade:{" "}
          <a
            className={externalLinkClass}
            href={`mailto:${LEGAL_ENTITY.privacyEmail}`}
          >
            {LEGAL_ENTITY.privacyEmail}
          </a>
        </p>
        <p>
          Esta política pode mudar para refletir o produto, fornecedores ou
          regras aplicáveis. Alterações relevantes terão data atualizada e,
          quando necessário, aviso adicional.
        </p>
        <p>
          Consulte o{" "}
          <a
            className={externalLinkClass}
            href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm"
            target="_blank"
            rel="noreferrer"
          >
            texto oficial da LGPD
          </a>{" "}
          e a página da{" "}
          <a
            className={externalLinkClass}
            href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares"
            target="_blank"
            rel="noreferrer"
          >
            ANPD sobre direitos dos titulares
          </a>
          .
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Política de Privacidade"
      breadcrumbLabel="Política de Privacidade"
      path="/privacidade"
      updatedAt={LEGAL_UPDATED_AT}
      intro="Este documento explica o tratamento de dados no site, na plataforma Flowo, no aplicativo e nas experiências de agendamento e atendimento."
      sections={sections}
    />
  );
}

<p align="center">
  <a href="https://sasuzin.github.io/Ivern-Code/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/ivern-code.jpg">
      <img src="docs/ivern-code.gif" width="100%" alt="Ivern Code — Software feito sob medida. Partículas azuis percorrem as três espirais da marca.">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://sasuzin.github.io/Ivern-Code/"><strong>Visitar o site</strong></a> &nbsp; · &nbsp;
  <a href="https://sasuzin.github.io/Ivern-Code/#projetos"><strong>Explorar projetos</strong></a> &nbsp; · &nbsp;
  <a href="https://sasuzin.github.io/Ivern-Code/#contato"><strong>Pedir um orçamento</strong></a>
</p>

# Ivern Code

Uma visita comercial vira um áudio no WhatsApp. Uma divergência na fatura atrasa um embarque. Uma equipe precisa saber qual versão de um procedimento está valendo. É a partir de situações como essas que a **Ivern Code** desenvolve software sob medida.

Fundada por **Luis Felipe Galvão Torrado** e **Luigi Boscariol**, a Ivern Code cria landing pages, sites, aplicativos, sistemas internos e agentes de IA. Este repositório reúne o código do site institucional e do portfólio interativo da empresa.

## Por dentro do portfólio

<p align="center"><strong>44 projetos e módulos</strong> &nbsp; · &nbsp; <strong>15 setores</strong> &nbsp; · &nbsp; <strong>109 imagens</strong></p>

Selecione uma tela para ver os detalhes em tamanho original. Todos os exemplos usam dados fictícios.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="projetos/real-7-2.webp"><img src="projetos/real-7-2.webp" width="100%" alt="Funil de vendas com oportunidades por etapa"></a>
      <h4>Lívia · Atendimento</h4>
      <p>O atendente recupera a conversa no WhatsApp e agenda o retorno. No funil, o gestor vê quais clientes ainda aguardam uma proposta.</p>
    </td>
    <td width="50%" valign="top">
      <a href="projetos/real-12-0.webp"><img src="projetos/real-12-0.webp" width="100%" alt="Evolução da equipe e distribuição por departamento"></a>
      <h4>Vértice RH · Pessoas</h4>
      <p>O RH acompanha o tamanho da equipe ao longo dos meses, compara departamentos e consulta as vagas em aberto.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="projetos/real-5-3.webp"><img src="projetos/real-5-3.webp" width="100%" alt="Conferência de uma requisição no almoxarifado"></a>
      <h4>Severus · Compras</h4>
      <p>Antes de cotar, o comprador confere o estoque item por item. Se houver saldo suficiente, ele atende a requisição com o material disponível.</p>
    </td>
    <td width="50%" valign="top">
      <a href="projetos/real-15-0.webp"><img src="projetos/real-15-0.webp" width="100%" alt="Processos de importação por fase e modal"></a>
      <h4>Fluxo Comex · Importação</h4>
      <p>A equipe identifica embarques com pendências. Se o peso na fatura estiver incorreto, o analista registra quem deve corrigir o documento e até quando.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="projetos/real-44-2.webp"><img src="projetos/real-44-2.webp" width="100%" alt="Revisão do código NCM sugerido"></a>
      <h4>Classificador fiscal · Mercadorias</h4>
      <p>O sistema sugere um código NCM a partir da descrição da mercadoria. O analista pode corrigir o código e justificar a decisão antes de aprovar.</p>
    </td>
    <td width="50%" valign="top">
      <a href="projetos/real-45-2.webp"><img src="projetos/real-45-2.webp" width="100%" alt="Conferência de notas fiscais recebidas"></a>
      <h4>Blue Fiscal IA · Notas fiscais</h4>
      <p>A IA extrai dados de fotos, PDFs e arquivos XML. Quando os totais divergem, o operador localiza a nota nas pendências e revisa o rascunho.</p>
    </td>
  </tr>
</table>

Na [galeria de projetos](https://sasuzin.github.io/Ivern-Code/#projetos), escolha um setor e percorra as telas de cada solução. No celular, toque em **Ampliar**, afaste dois dedos para ver os detalhes e volte a 1× para deslizar entre as imagens.

Na galeria, você também pode conhecer o **CRM pelo WhatsApp**, que transforma áudios de visitas em registros comerciais para o vendedor revisar, e o **Hermes SGI**, que responde a dúvidas citando a versão do procedimento consultado.

> Algumas telas vêm de módulos isolados. Para automações sem interface própria, a galeria mostra o sistema que recebe os resultados. O código dos sistemas de clientes permanece fora deste repositório.

## Quando vale a pena ter um sistema próprio?

Em uma operação de comércio exterior, a equipe dos fundadores desenvolveu e mantém mais de dez sistemas internos. A comparação entre licenças e custos de operação indica uma **economia líquida estimada de R$ 250 mil por ano**.

| Componente da estimativa | Valor anual aproximado |
| --- | ---: |
| Assinaturas canceladas de CRM, RH e compras | R$ 70 mil |
| Licenças que a empresa deixou de contratar, a preços de mercado | R$ 280 mil |
| Infraestrutura, IA e ferramentas | − R$ 100 mil |
| **Economia líquida estimada** | **R$ 250 mil** |

Parte desse valor corresponde a despesas futuras evitadas. Para avaliar outro projeto, é preciso considerar as licenças em uso, o volume de trabalho e o custo de manter a solução.

## Como o site funciona

A página usa **HTML, CSS e JavaScript** e é publicada no **GitHub Pages**. A abertura usa **Three.js** para desenhar as três espirais da marca com filamentos de luz que respondem ao toque e ao mouse. Há uma alternativa em Canvas 2D para navegadores sem WebGL 2.

O visitante pode pausar a animação. O site também respeita a preferência de movimento reduzido do dispositivo. No formulário de orçamento, a pessoa escolhe o serviço, descreve a ideia e revisa a mensagem no WhatsApp antes de enviá-la.

<details>
<summary><strong>Executar localmente e conhecer os arquivos</strong></summary>

Com Git e Python 3 instalados, execute os comandos abaixo. O site dispensa instalação de pacotes e etapa de compilação.

```bash
git clone https://github.com/Sasuzin/Ivern-Code.git
cd Ivern-Code
python -m http.server 5173 --bind 127.0.0.1
```

Abra [a versão local](http://127.0.0.1:5173/). Se o comando disponível no seu sistema for `python3`, use-o no lugar de `python`.

| Arquivo | Responsabilidade |
| --- | --- |
| [index.html](index.html) | Conteúdo, casos de uso e estrutura da galeria |
| [style.css](style.css) | Identidade visual, layouts responsivos e transições |
| [site.js](site.js) | Filtros, carrossel, zoom por gesto e integração com o WhatsApp |
| [motion.js](motion.js) | Animação da marca e efeitos de rolagem |
| [projetos/](projetos/) | Imagens das demonstrações |

As licenças do [Three.js](THREE-LICENSE.txt) e da [fonte Manrope](FONT-LICENSE.txt) acompanham o projeto.

</details>

## Vamos conversar?

Qual tarefa a sua equipe ainda faz à mão? Conte como ela funciona hoje, quem participa e onde costuma travar. Esse é um bom ponto de partida para desenharmos uma solução.

**[Falar pelo WhatsApp](https://wa.me/5511992162667)** &nbsp; · &nbsp; [Iverncode@gmail.com](mailto:Iverncode@gmail.com)

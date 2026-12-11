// LP Timidati · Frigorífico (base: LP v2 JRFB)
// Gera index.html a partir de src.html. Uso: node build.js
const fs = require('fs');
const path = require('path');
const dir = __dirname;

// ---------- Configuração ----------
const CFG = {
  GTM_ID: 'GTM-WSJVCX34',
  WA_URL: 'https://wa.me/5565996581616?text=' + encodeURIComponent('Olá! Trabalho (ou trabalhei) em frigorífico e gostaria de uma análise inicial do meu caso.'),
  PHONE: '(65) 99658-1616',
  EMAIL: 'timidati@timidati.com.br',
  ASSETS: 'assets', // ao subir para o WordPress, trocar pela URL da pasta de uploads
};

// Objeções reais do briefing, respondidas sem promessas de resultado
const FAQ = [
  ['Tenho medo de procurar um advogado e perder meu emprego.', 'O primeiro contato é sigiloso: <strong>a empresa não fica sabendo</strong> que você buscou orientação. <strong>Nenhuma medida é tomada sem a sua autorização</strong>, e a equipe explica antes como cada caminho funciona.'],
  ['Não sei se tenho direito ao adicional de insalubridade.', 'Depende das condições do seu trabalho: o ambiente, a exposição ao frio e a outros agentes, a função exercida e os equipamentos usados. É exatamente isso que a <strong>análise inicial</strong> avalia.'],
  ['A empresa fornece equipamentos de proteção. Então não tenho direitos adicionais?', 'Não necessariamente. O simples fornecimento do equipamento de proteção <strong>não afasta, por si só, o adicional de insalubridade</strong>. É preciso verificar se o EPI é adequado, se é usado de fato e se elimina a exposição.'],
  ['Já saí do frigorífico. Ainda posso reivindicar meus direitos?', 'Em regra, a ação pode ser proposta <strong>em até 2 anos após o fim do contrato</strong> e alcança os <strong>5 anos anteriores</strong>. Por isso, quanto antes o caso for analisado, melhor.'],
  ['Não tenho documentos para comprovar minha situação.', '<strong>Isso não impede a conversa.</strong> Holerites, registros de ponto, atestados, exames e mensagens podem ser reunidos depois, e testemunhas também podem ajudar. A equipe orienta o que é útil no seu caso.'],
  ['Sentir dores físicas não faz parte do trabalho?', '<strong>Dor constante não deve ser tratada como normal.</strong> Movimentos repetitivos e esforço físico podem ter relação com doenças ocupacionais. Procure atendimento médico, guarde laudos e atestados, e a análise jurídica verifica a relação com o trabalho.'],
  ['Tenho medo de sofrer represálias da empresa.', '<strong>Buscar os próprios direitos é uma garantia de todo trabalhador.</strong> Se houver retaliação, essa conduta também pode ser analisada. Na conversa, você recebe orientação sobre como agir com segurança.'],
  ['Não sei quanto custa contratar um advogado.', 'As condições são explicadas com clareza no primeiro contato, <strong>antes de qualquer contratação</strong>. Assim você decide sabendo exatamente como funciona.'],
  ['O atendimento jurídico online é confiável?', 'Sim. A conversa, o envio de documentos e o acompanhamento acontecem por canais digitais, com sigilo. A Timidati Advocacia e Consultoria Jurídica atua <strong>desde 2012</strong>, com sede em Sorriso-MT, onde também atende presencialmente com agendamento.'],
];

let page = fs.readFileSync(path.join(dir, 'src.html'), 'utf8');

page = page.replace('<!--FAQ-->', FAQ.map(([q, a], i) => `        <details class="faq-item rv"${i === 0 ? ' open' : ''}>
          <summary><span>${q}</span><span class="faq-plus"><svg class="ic" aria-hidden="true"><use href="#ic-plus"/></svg></span></summary>
          <div class="faq-a"><p>${a}</p></div>
        </details>`).join('\n'));

const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) };
page = page.replace('<!--FAQ_LD-->', `    <script type="application/ld+json">${JSON.stringify(ld)}</script>`);

// Ícones (Phosphor, traço light) usados viram <symbol>
const used = [...new Set([...page.matchAll(/#ic-([a-z-]+)/g)].map(m => m[1]))];
page = page.replace('<!--ICONS-->', used.map(n => {
  const svg = fs.readFileSync(path.join(dir, 'assets/icons', n + '.svg'), 'utf8');
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<symbol id="ic-${n}" viewBox="0 0 256 256" fill="currentColor">${inner}</symbol>`;
}).join('\n'));

for (const [k, v] of Object.entries(CFG)) page = page.split(`{{${k}}}`).join(v);
if (/\{\{[A-Z_]+\}\}/.test(page)) throw new Error('placeholder sem valor: ' + page.match(/\{\{[A-Z_]+\}\}/)[0]);

// Sem palavras viúvas: une as duas últimas palavras de títulos, parágrafos, itens e perguntas
let fixed = 0;
page = page.replace(/<(h1|h2|h3|p|li|summary|figcaption|dd)(\s[^>]*)?>([\s\S]*?)<\/\1>/g, (all, tag, attrs = '', inner) => {
  if (/<(h[1-3]|p|li|ul|ol|div|a)\b/.test(inner)) return all;  // contém blocos: os filhos são tratados
  const parts = inner.split(/(<[^>]+>)/);
  for (let i = parts.length - 1; i >= 0; i--) {
    if (parts[i].startsWith('<')) continue;
    const t = parts[i];
    const m = t.match(/^([\s\S]*\S)?( +)(\S+\s*)$/) || (t.match(/^([\s\S]*\S) +$/) ? [null, t.trimEnd(), ' ', ''] : null);
    if (!m) { if (/\S/.test(t)) continue; else continue; }
    if (m[1] === undefined) continue;
    parts[i] = m[1] + '&nbsp;' + m[3];
    fixed++;
    break;
  }
  return `<${tag}${attrs}>${parts.join('')}</${tag}>`;
});

fs.writeFileSync(path.join(dir, 'index.html'), page);
console.log(`index.html ${(page.length / 1024).toFixed(1)} KB · ícones: ${used.length} · viúvas evitadas: ${fixed}`);

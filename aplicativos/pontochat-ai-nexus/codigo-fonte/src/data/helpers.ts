export function avg(values:number[]){return values.length?values.reduce((a,b)=>a+b,0)/values.length:0}
export function youtubeId(url=''){
 const t=url.trim();if(/^[A-Za-z0-9_-]{11}$/.test(t))return t
 const patterns=[/[?&]v=([A-Za-z0-9_-]{11})/,/youtu\.be\/([A-Za-z0-9_-]{11})/,/\/shorts\/([A-Za-z0-9_-]{11})/,/\/embed\/([A-Za-z0-9_-]{11})/]
 for(const p of patterns){const m=t.match(p);if(m)return m[1]}return ''
}
export function localAnalyze(t=''){
 let score=45;const tags:string[]=[];const tips:string[]=[]
 if(/[.!?…]/.test(t)){score+=15;tags.push('fechamento')}else tips.push('Falta um sinal de fechamento no final da mensagem.')
 if(/^[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ]/.test(t)){score+=10;tags.push('inicial maiúscula')}else tips.push('Considere iniciar a mensagem com letra maiúscula.')
 if(/^[A-Za-zÀ-ÿ]+,/.test(t)){score+=15;tags.push('vocativo')}else tips.push('Se a mensagem começa chamando alguém, avalie se há vocativo e vírgula.')
 if(/\?/.test(t)){score+=15;tags.push('pergunta')}
 return {score:Math.min(score,100),tags,tips}
}
export function localNinaReply(text:string){
 const t=text.toLowerCase()
 if(t.includes('desafio'))return 'Desafio: pontue esta mensagem fictícia — “professora posso entregar amanhã não consegui terminar”. Depois, explique o efeito de sentido de cada sinal escolhido.'
 if(t.includes('vírgula')&&t.includes('sentido'))return 'A vírgula pode separar termos, marcar vocativos e organizar orações. Em alguns contextos, mudar sua posição altera a leitura e até o sentido. Compare “Não quero você aqui.” com “Não, quero você aqui.”.'
 if(t.includes('atividade'))return 'Você pode transformar uma conversa em atividade pedindo três ações: identificar o ruído, propor uma reescrita e justificar como a pontuação muda a intenção ou a clareza.'
 const a=localAnalyze(text.replace(/^analise:\s*/i,''));return `Análise da Nina IA: ${a.tips.join(' ')} Observe especialmente intenção, clareza e efeito de sentido.`
}
export function uid(prefix='id'){return `${prefix}-${Math.random().toString(36).slice(2,10)}`}

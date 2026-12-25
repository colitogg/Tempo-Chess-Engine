const allowed=url=>/^https:\/\/(www\.chess\.com\/(play\/computer|analysis)|lichess\.org\/analysis)([/?#]|$)/.test(url)
chrome.action.onClicked.addListener(tab=>chrome.tabs.sendMessage(tab.id,'show').catch(()=>chrome.tabs.create({url:'https://www.chess.com/play/computer'})))
chrome.runtime.onMessage.addListener((q,s,reply)=>{
 if(!allowed(s.url)||s.frameId!==0||q?.type!=='hint')return
 chrome.runtime.sendNativeMessage('local.tempo.solo',{fen:q.fen,moves:q.moves,ms:3000}).then(reply,()=>reply({Error:'Run Connect.cmd and click Retry.'}))
 return true
})

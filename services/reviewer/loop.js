import {spawn} from 'node:child_process';
const seconds=Number(process.env.REVIEW_INTERVAL_SECONDS||300);
if(!Number.isInteger(seconds)||seconds<60||seconds>3600)throw Error('REVIEW_INTERVAL_SECONDS must be 60–3600');
for(const k of ['REVIEWER_KEY','OPENAI_API_KEY','REVIEW_MODEL','BOARD_URL'])if(!process.env[k])throw Error('Set '+k+' for the independent review worker');
let stopping=false,child,timer;
function run(){
  if(stopping)return;
  child=spawn(process.execPath,[new URL('./review.js',import.meta.url).pathname,'queue'],{stdio:'inherit'});
  child.on('error',()=>console.error('Reviewer process failed to start'));
  child.on('close',code=>{
    child=null;
    if(code!==0&&!stopping)console.error('Reviewer run failed; no automatic approval will be issued');
    if(!stopping)timer=setTimeout(run,seconds*1000);
  });
}
function stop(){stopping=true;clearTimeout(timer);child?.kill('SIGTERM');}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
run();

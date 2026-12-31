// Run with Node from the repository root after editing works.js. No dependencies.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir = existsSync('dist/works.js')?'dist/':'';
const data=readFileSync(dir+'works.js','utf8');
const projects=JSON.parse(data.split('const projects = ')[1].split(';\n')[0]);
const states=JSON.parse(data.split('const projectStates = ')[1].split(';\n')[0]);
const file=dir+'index.html';
const h=readFileSync(file,'utf8');
const cards=projects.filter(x=>x.featured).sort((a,b)=>a.featured-b.featured);
assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
assert.deepEqual(cards.map(p=>p.featured),cards.map((_,i)=>i+1));
for(const p of projects){
  assert.match(p.id,/^[a-z0-9-]+$/);
  assert.ok(states[p.state] && p.name && p.eng && p.jaDesc && p.enDesc && p.date && p.type,p.id);
  assert.ok(!p.featured || p.jaLead && p.enLead,p.id);
  assert.ok(['App','AI Agent','Automation','Tool'].includes(p.cat));
  assert.ok(['p','a','b','c','d','e','f'].includes(p.sheet) && [0,1,2,3].includes(p.art));
  assert.ok(existsSync(dir+'assets/'+(p.sheet==='p'?'projects':'works-'+p.sheet)+'.webp'));
  assert.equal(Boolean(p.url),['Live','Demo'].includes(p.state),p.id);
  if(p.url){
    const url=new URL(p.url);
    assert.equal(url.protocol,'https:');
    assert.ok(!url.username && !url.password && !url.search && !url.hash);
    assert.ok(!/github\.com|chatgpt\.site|localhost|127\.0\.0\.1/.test(url.hostname));
  }
}
const tag=(jp,en)=>'<span lang="ja">'+jp+'</span><span lang="en">'+en+'</span>';
const art=p=>'<span class="art" data-sheet="'+p.sheet+'" data-art="'+p.art+'" aria-hidden="true"></span>';
const headline=p=>tag(p.name,p.eng);
const titles=cards.map(p=>'<a class="work" href="#entry-'+p.id+'">'+art(p)+'<span class="work-summary"><span class="work-name">'+headline(p)+'</span><span class="work-copy">'+tag(p.jaLead,p.enLead)+'</span></span></a>');
const all=projects.map(p=>{
  const cta=p.url?'<a class="visit" href="'+p.url+'" target="_blank" rel="noopener noreferrer">'+tag(p.jaAction||'サイトを開く',p.enAction||'Visit project')+'</a>':'';
  return '<details id="entry-'+p.id+'"><summary>'+art(p)+'<span>'+headline(p)+'<small>'+tag(...states[p.state])+'</small></span><span class="plus" aria-hidden="true"></span></summary><p>'+tag(p.jaDesc,p.enDesc)+'</p>'+cta+'</details>';
});
const output='<noscript>\n'+`
      <style>
        .switch-view,#selected,.languages,#copy,.localtime{display:none}
        html:has(#alternate:checked)[data-lang=ja] [lang=en]{display:revert!important}
        html:has(#alternate:checked)[data-lang=ja] [lang=ja]{display:none!important}
        .fallback-lang{display:inline-flex;gap:10px;min-height:44px;align-items:center;margin-bottom:24px}
        .fallback-list summary .art{width:74px;flex-shrink:0}
        .fallback-list small{display:block;color:var(--dim)}
        .fallback-list details{scroll-margin:40px;margin-top:12px}
      </style>
      <label class="fallback-lang"><input type="checkbox" id="alternate">English</label>
      <div class="gallery">${titles.join('\n')}</div>
      <h2 style="margin-block:1em .5em"><em>All</em> Works (${projects.length})</h2>
      <div class="fallback-list">${all.join('\n')}</div>
    </noscript>`;
assert.ok(h.includes('<noscript>'));
const out=h.replace(/<noscript>[\s\S]*?<\/noscript>/,()=>output);
if(process.argv.includes('--check'))assert.ok(h===out,'Refresh the no-script listing');
else writeFileSync(file,out);
console.log(projects.length+' works, '+cards.length+' selected, '+projects.filter(x=>x.state==='Live').length+' live, '+projects.filter(x=>x.state==='Demo').length+' demos');

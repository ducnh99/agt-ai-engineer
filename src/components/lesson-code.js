import CopyCodeButton from './copy-code-button';
export default function LessonCode({ example, locale, codeId }) {
 return <div className="lesson-code-example">
  <div className="code-title"><span>{example.filename} <small>{example.language}</small></span><CopyCodeButton targetId={codeId} locale={locale}/></div>
  <p className="example-setup">{example.setup[locale]}</p>
  <pre><code id={codeId}>{example.code}</code></pre>
  <p className="example-explanation">{example.explanation[locale]}</p>
 </div>;
}

import { Link } from "react-router-dom";
import PageHead from "../common/PageHead";
import blogIndex from "../../utils/blogIndex";

export default function Blogs() {
  return (
    <section id="blogs" className="site-page">
      <PageHead eyebrow="11 - From the workshop" title={<>Stories behind<br />the machines.</>}
        intro="Project updates, competition reports, research notes and team news." />
      <div className="blog-grid">
        {blogIndex.map((b, i) => (
          <Link key={b.slug} to={`/blogs/${b.slug}`} className="blog-card">
            <div className="blog-thumb">{String(i + 1).padStart(2, "0")} / {b.category.toUpperCase()}</div>
            <div className="blog-copy">
              <div className="meta">{b.category} · {b.date}</div>
              <h3>{b.title}</h3>
              <p>{b.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

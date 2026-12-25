
import "./Portfolio.css";

function Portfolio() {
  return (
    <main className="portfolio-page">

      <section className="portfolio-hero">
        <div className="portfolio-intro">
          <span className="portfolio-tag">WELCOME TO MY PORTFOLIO</span>

          <h1>
            Hello, I'm <span>Darshan Acharya</span>
          </h1>

          <h2>BSc CSIT Student | Aspiring Web Developer</h2>

          <p>
            I am a Computer Science student from Nepal passionate about
            technology, programming and web development. I enjoy learning
            new technologies and building useful real-world projects.
          </p>

          <a href="#contact" className="portfolio-btn">
            Contact Me
          </a>
        </div>

       <div className="portfolio-avatar">
  <img src="/darshan.webp" alt="Darshan Acharya" />
  <h3>Darshan Acharya</h3>
  <p>Technology Enthusiast</p>
</div>
      </section>

      <section className="portfolio-section" id="about">
        <span className="portfolio-tag">GET TO KNOW ME</span>
        <h2>About Me</h2>

        <p>
          I am currently pursuing a Bachelor of Science in Computer
          Science and Information Technology (BSc CSIT) in Nepal.
          I have a strong interest in programming, web development
          and modern technology.
        </p>

        <p>
          I have been learning HTML, CSS, JavaScript and React.
          I am focusing on frontend development and exploring
          backend technologies to become a full-stack developer.
        </p>
      </section>

      <section className="portfolio-section">
        <span className="portfolio-tag">WHAT I KNOW</span>
        <h2>My Skills</h2>

        <div className="portfolio-grid">
          {["HTML", "CSS", "JavaScript", "React", "C Programming", "Firebase"].map(skill => (
            <div className="portfolio-card" key={skill}>
              <h3>{skill}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="portfolio-contact" id="contact">
        <span className="portfolio-tag">LET'S CONNECT</span>

        <h2>Want to Work Together?</h2>

        <p>
          Have an idea, project or collaboration opportunity?
          Feel free to contact me directly on WhatsApp.
        </p>

        <a
          href="https://wa.me/9779866941497?text=Hello%20Darshan%2C%20I%20would%20like%20to%20connect%20with%20you."
          target="_blank"
          rel="noopener noreferrer"
          className="portfolio-btn whatsapp-btn"
        >
          Contact Me on WhatsApp
        </a>
      </section>

      <footer className="portfolio-footer">
        <p>© {new Date().getFullYear()} Darshan Acharya. All Rights Reserved.</p>
        <p>Keep Learning, Keep Building, Keep Growing.</p>
      </footer>

    </main>
  );
}

export default Portfolio;

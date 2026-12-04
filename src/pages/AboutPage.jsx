function AboutPage() {
  return (
    <div>
      <h2>About Do It List</h2>

      <p>
        Do It List is a simple application designed to help
        organize and manage their daily tasks.
      </p>

      {/* Application features */}
      <section>
        <h3>Features</h3>
        <ul>
          <li>Create, update, and complete tasks.</li>
          <li>Search and sort tasks.</li>
          <li>Filter tasks by status.</li>
          <li>Navigate between pages.</li>
          <li>User authentication.</li>
        </ul>
      </section>

      {/* Technologies used */}
      <section>
        <h3>Technologies</h3>
        <ul>
          <li>React</li>
          <li>React Router</li>
          <li>Vite</li>
          <li>JavaScript</li>
          <li>REST API</li>
        </ul>
      </section>
    </div>
  );
}

export default AboutPage;
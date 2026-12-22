import Navbar from "../components/Navbar";

function Home() {
  return (
    <main className="min-h-screen bg-[#F7F6F0]">

      <Navbar />

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative min-h-[650px] flex items-center overflow-hidden"
      >
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=2000&auto=format&fit=crop')",
          }}
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#092B24]/95 via-[#092B24]/75 to-transparent" />

        {/* Hero content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-10 py-24">

          <div className="max-w-2xl">

            <div className="inline-flex items-center gap-2 border border-white/30 rounded-full px-4 py-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-[#EBAF45]" />
              <span className="text-white/90 text-xs tracking-[0.18em] uppercase">
                A Smarter Way to Solar
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-semibold text-white leading-[1.08] tracking-tight">
              Power Your
              <br />
              Tomorrow.
              <br />

              <span className="text-[#EBAF45]">
                Today.
              </span>
            </h1>

            <p className="text-white/75 text-base md:text-lg leading-8 mt-7 max-w-lg">
              Make the switch to cleaner energy with thoughtfully
              designed solar solutions. Discover how solar can
              transform the way you power your home or business.
            </p>

            <div className="flex flex-wrap gap-4 mt-10">

              <a
                href="#contact"
                className="bg-[#EBAF45] text-[#092B24] px-8 py-4 rounded-full font-semibold text-sm hover:bg-white transition duration-300"
              >
                Explore Solar Solutions →
              </a>

              <a
                href="#about"
                className="border border-white/50 text-white px-8 py-4 rounded-full font-medium text-sm hover:bg-white hover:text-[#092B24] transition duration-300"
              >
                Discover SRK Solar
              </a>

            </div>
          </div>
        </div>

        {/* Bottom label */}
        <div className="absolute bottom-8 right-10 hidden md:block">
          <p className="text-white/70 text-xs tracking-[0.2em] uppercase">
            Clean Energy · Brighter Living
          </p>
        </div>

      </section>

      {/* INTRODUCTION SECTION */}
      <section id="about" className="py-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">

          <div>
            <p className="text-[#B9852E] text-sm font-semibold tracking-[0.2em] uppercase mb-5">
              Welcome to SRK Solar
            </p>

            <h2 className="text-4xl md:text-5xl text-[#123D32] font-semibold leading-tight">
              Energy that works
              <br />
              for your future.
            </h2>
          </div>

          <div>
            <p className="text-[#68736E] text-lg leading-8">
              We believe that choosing solar should be simple,
              transparent and rewarding. SRK Solar aims to make
              the journey from your first enquiry to installation
              and beyond easier to understand and manage.
            </p>

            <a
              href="#solutions"
              className="inline-block mt-7 text-[#123D32] font-semibold border-b-2 border-[#EBAF45] pb-2 hover:text-[#B9852E] transition"
            >
              Discover what we offer →
            </a>
          </div>

        </div>
      </section>

      {/* SOLUTIONS SECTION */}
      <section id="solutions" className="bg-white py-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">

          <p className="text-[#B9852E] text-sm font-semibold tracking-[0.2em] uppercase mb-4">
            Our Solutions
          </p>

          <h2 className="text-4xl md:text-5xl font-semibold text-[#123D32] max-w-xl">
            Solar solutions designed around you.
          </h2>

          <div className="grid md:grid-cols-3 gap-8 mt-14">

            {[
              {
                number: "01",
                title: "Residential Solar",
                description:
                  "Explore solar possibilities for your home and everyday energy needs.",
              },
              {
                number: "02",
                title: "Commercial Solar",
                description:
                  "Discover solar solutions for businesses and commercial properties.",
              },
              {
                number: "03",
                title: "Solar Support",
                description:
                  "Stay connected with installation updates and ongoing service support.",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="border-t-2 border-[#EBAF45] pt-7 pb-5"
              >
                <p className="text-sm text-[#B9852E] font-semibold">
                  {item.number}
                </p>

                <h3 className="text-2xl text-[#123D32] font-semibold mt-5">
                  {item.title}
                </h3>

                <p className="text-[#68736E] leading-7 mt-4">
                  {item.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* PROJECTS SECTION */}
      <section id="projects" className="py-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto text-center">

          <p className="text-[#B9852E] text-sm font-semibold tracking-[0.2em] uppercase mb-4">
            Our Work
          </p>

          <h2 className="text-4xl font-semibold text-[#123D32]">
            Solar projects. Real impact.
          </h2>

          <p className="text-[#68736E] mt-5 max-w-2xl mx-auto leading-7">
            Every project tells a story. This space will showcase
            actual SRK Solar installations and customer experiences.
          </p>

          <div className="mt-10 bg-[#EAECE5] rounded-2xl p-12">
            <p className="text-[#68736E]">
              SRK Solar project gallery will appear here.
            </p>
          </div>

        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact"
        className="bg-[#123D32] py-20 px-6 lg:px-10"
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">

          <div>
            <p className="text-[#EBAF45] text-sm tracking-[0.2em] uppercase mb-4">
              Start Your Solar Journey
            </p>

            <h2 className="text-3xl md:text-5xl text-white font-semibold">
              Let's talk about solar.
            </h2>
          </div>

          <a
            href="mailto:contact@srksolar.com"
            className="bg-[#EBAF45] text-[#092B24] px-8 py-4 rounded-full font-semibold hover:bg-white transition"
          >
            Get in Touch →
          </a>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#092B24] text-white/60 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} SRK Solar. All rights reserved.</p>
          <p>Powering a brighter future.</p>
        </div>
      </footer>

    </main>
  );
}

export default Home;
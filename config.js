// Configuración pública de la web: WhatsApp, reservas y categorías.
const CONFIG = {
  whatsapp: "34645973258", // código de país + número, sin + ni espacios
  diasAdelante: 60, // cuántos días a futuro se puede reservar
  servicios: [
    {
      n: "Manos",
      slug: "manos",
      items: ["Manicura, esmaltado tradicional y semipermanente, gel rubber y acrílicas."],
      p: "",
    },
    {
      n: "Pies",
      slug: "pies",
      items: ["Pedicura y esmaltado tradicional o semipermanente."],
      p: "",
    },
    {
      n: "Facial",
      slug: "facial",
      items: ["Limpieza facial básica y profunda."],
      p: "",
    },
    {
      n: "Depilación",
      slug: "depilacion",
      items: ["Depilación con cera en distintas zonas."],
      p: "",
    },
  ],
};

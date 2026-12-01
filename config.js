// Configuración pública de la web: WhatsApp, reservas y categorías.
const CONFIG = {
  whatsapp: "34645973258", // código de país + número, sin + ni espacios
  diasAdelante: 60, // cuántos días a futuro se puede reservar
  servicios: [
    {
      n: "Manos",
      slug: "manos",
      items: ["Manicura, esmaltado y cuidado de cutículas para mantener tus manos prolijas y elegantes."],
      p: "",
    },
    {
      n: "Pies",
      slug: "pies",
      items: ["Pedicura y cuidado integral para lucir pies suaves, saludables y siempre bien arreglados."],
      p: "",
    },
    {
      n: "Facial",
      slug: "facial",
      items: ["Limpieza, hidratación y cuidado personalizado para devolverle luminosidad y equilibrio a tu piel."],
      p: "",
    },
    {
      n: "Depilación",
      slug: "depilacion",
      items: ["Métodos de depilación pensados para una piel suave, cuidada y confortable."],
      p: "",
    },
  ],
};

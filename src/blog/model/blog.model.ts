// Ajustes del blog público: título, autor, redes y tema

export interface AjustesBlog {
  title: string;
  description: string;
  author: string;
  theme_template_id: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
}

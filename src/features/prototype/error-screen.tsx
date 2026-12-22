import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

function openHome() {
  window.location.hash = "/";
  window.location.reload();
}

/** Last resort for render errors. It stays outside the store and router, which may have failed. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="prototype-section">
        <div role="alert">
          <h1>Coś poszło nie tak</h1>
          <p className="my-5">
            Nie udało się wyświetlić tej strony. Zmiany zapisane wcześniej w tej przeglądarce nie
            zostały usunięte.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
          <Button variant="outline" onClick={openHome}>
            Przejdź do strony głównej
          </Button>
        </div>
        <p className="mt-6">
          Jeśli błąd się powtarza, zrób zrzut ekranu i przekaż go osobie, od której masz ten link.
        </p>
      </main>
    );
  }
}

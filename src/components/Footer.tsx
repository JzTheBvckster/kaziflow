import { MaterialIcon } from "./MaterialIcon";

type FooterProps = {
  workspace: string;
  onNavigate: (href: string) => void;
};

export function Footer({ workspace, onNavigate }: FooterProps) {
  void onNavigate;

  return (
    <footer className="app-footer">
      <div>
        <strong>
          <MaterialIcon name="bolt" />
          <span>KaziFlow</span>
        </strong>
        <p>Built for fast-moving teams and clean handoffs.</p>
      </div>

      <small>{workspace} workspace synced just now</small>
    </footer>
  );
}

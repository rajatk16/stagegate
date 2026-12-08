interface Props {
  targetId?: string;
}

export const SkipToContent = ({ targetId = 'main-content' }: Props) => (
  <a
    href={`#${targetId}`}
    onClick={(event) => {
      const target = document.getElementById(targetId);
      if (target) {
        event.preventDefault();
        target.focus();
        target.scrollIntoView({
          block: 'start',
        });
      }
    }}
    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg"
  >
    Skip to main content
  </a>
);

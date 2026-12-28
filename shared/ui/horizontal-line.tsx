const HorizontalLineWithText = ({ text }: { text: string }) => {
  return (
    <div className="relative flex items-center py-5">
      <div className="grow border-t border-border"></div>
      <span className="mx-4 shrink text-sm text-muted-foreground">{text}</span>
      <div className="grow border-t border-border"></div>
    </div>
  );
};

export { HorizontalLineWithText };

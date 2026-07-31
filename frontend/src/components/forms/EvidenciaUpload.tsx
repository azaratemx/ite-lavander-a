type Props = {
  onFile: (file: File | null) => void;
};

export function EvidenciaUpload({ onFile }: Props) {
  return (
    <input
      type="file"
      accept="image/*"
      onChange={(e) => onFile(e.target.files?.[0] || null)}
    />
  );
}

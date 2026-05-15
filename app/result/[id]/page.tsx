import { ResultDetail } from "@/components/result-detail";

type ResultPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ResultPage({ params }: ResultPageProps) {
  const { id } = await params;
  return <ResultDetail id={id} />;
}

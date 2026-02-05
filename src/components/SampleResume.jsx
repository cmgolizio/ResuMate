import { useRouter } from "next/navigation";

const SampleResume = () => {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        const res = await fetch("/api/dev/generate-sample", { method: "POST" });
        const json = await res.json();
        if (json.resumeId) {
          router.push(`/editor/${json.resumeId}`);
        }
      }}
      className='mt-6 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700'
    >
      Generate Sample Resume (Dev Mode)
    </button>
  );
};

export default SampleResume;

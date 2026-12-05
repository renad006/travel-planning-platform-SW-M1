import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { ItineraryDetails } from "@/features/itineraries/api";
import { ItineraryEditor } from "@/features/itineraries/components/ItineraryEditor";
import { notFound, redirect } from "next/navigation";
import { ApiError } from "@/lib/api";

export default async function EditItineraryPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  
  let data: ItineraryDetails;
  try {
    data = await serverGet<ItineraryDetails>(`/api/itineraries/${params.id}`);
  } catch (error) {
    // If the token expired, force them to log in again
    if (error instanceof ApiError && error.statusCode === 401) {
      redirect("/login");
    }
    // If the ID is wrong or not theirs, show 404
    return notFound();
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8">
        <Link href="/itineraries" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to My Itineraries
        </Link>
        <div className="flex justify-between items-end mt-2">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{data.title}</h1>
            <p className="text-muted-foreground mt-1">
              {data.countries.join(", ")} • Starts {new Date(data.startDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <ItineraryEditor initialData={data} />
    </div>
  );
}
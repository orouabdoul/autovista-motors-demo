import { CatalogueSkeleton } from "@/components/catalogue/catalogue";

export default function Loading() {
  return (
    <>
      <section className="bg-graphite pt-28 pb-10 md:pt-32 md:pb-14" aria-hidden>
        <div className="container-site">
          <div className="h-4 w-40 rounded bg-anthracite" />
          <div className="mt-5 h-14 w-80 max-w-full rounded bg-anthracite" />
        </div>
      </section>
      <div className="bg-ivory pt-6 lg:pt-10">
        <CatalogueSkeleton />
      </div>
    </>
  );
}

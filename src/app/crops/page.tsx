import { getAllCrops } from '@/lib/data';
import CropList from './crop-list';

export default async function CropsPage() {
  const allCrops = await getAllCrops();

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
      <div className="space-y-2 text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Crop Catalog</h1>
        <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed">
          Find the perfect crop to sponsor. Filter by type, region, or search for a specific farmer or crop.
        </p>
      </div>
      <CropList allCrops={allCrops} />
    </div>
  );
}

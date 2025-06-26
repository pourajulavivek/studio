export type Farmer = {
  id: string;
  name: string;
  location: string;
  story: string;
  imageUrl: string;
  crops: string[];
  farmingPractices: string;
  needs: string[];
};

export type Crop = {
  id: string;
  name: string;
  type: 'Vegetable' | 'Fruit' | 'Grain';
  region: string;
  farmerId: string;
  imageUrl: string;
  description: string;
  adoptionGoal: number;
  adoptionRaised: number;
  estimatedHarvestDate: string;
};

export const farmers: Farmer[] = [
  {
    id: '1',
    name: 'Maria Santos',
    location: 'Batangas, Philippines',
    story: "Maria has been farming for over 20 years, inheriting the land from her parents. She focuses on organic methods to grow high-quality vegetables but struggles with outdated irrigation systems, especially during the dry season. Sponsorship would help her install a new water pump.",
    imageUrl: 'https://placehold.co/400x400.png',
    crops: ['101', '102'],
    farmingPractices: 'Organic, Sustainable, No-till farming',
    needs: ['New water pump', 'Organic fertilizers', 'Improved storage facility']
  },
  {
    id: '2',
    name: 'John Kiptoo',
    location: 'Rift Valley, Kenya',
    story: "John is a young farmer passionate about modernizing his family's maize farm. He wants to introduce drought-resistant seeds to combat changing weather patterns but lacks the initial capital. Support would allow him to purchase these improved seeds and ensure a stable harvest.",
    imageUrl: 'https://placehold.co/400x400.png',
    crops: ['201'],
    farmingPractices: 'Crop rotation, Integrated Pest Management',
    needs: ['Drought-resistant seeds', 'Tractor for tilling', 'Pest control solutions']
  },
  {
    id: '3',
    name: 'Ananya Sharma',
    location: 'Punjab, India',
    story: "Ananya leads a small cooperative of women farmers who cultivate wheat. They aim to build a local mill to process their grain, increasing their income and creating jobs. They need funding for the milling equipment and a small building.",
    imageUrl: 'https://placehold.co/400x400.png',
    crops: ['301'],
    farmingPractices: 'Cooperative farming, Water conservation',
    needs: ['Grain milling machine', 'Silo for storage', 'Training on value addition']
  },
];

export const crops: Crop[] = [
  {
    id: '101',
    name: 'Heirloom Tomatoes',
    type: 'Vegetable',
    region: 'Asia',
    farmerId: '1',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'Juicy and flavorful heirloom tomatoes grown using traditional organic methods. Perfect for salads and sauces.',
    adoptionGoal: 500,
    adoptionRaised: 250,
    estimatedHarvestDate: 'August 15, 2024',
  },
  {
    id: '102',
    name: 'Green Beans',
    type: 'Vegetable',
    region: 'Asia',
    farmerId: '1',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'Crisp and tender green beans, a staple in many local dishes. High in vitamins and grown with care.',
    adoptionGoal: 300,
    adoptionRaised: 300,
    estimatedHarvestDate: 'July 30, 2024',
  },
  {
    id: '201',
    name: 'Drought-Resistant Maize',
    type: 'Grain',
    region: 'Africa',
    farmerId: '2',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'A resilient variety of maize that thrives even with limited water, ensuring food security for the community.',
    adoptionGoal: 1200,
    adoptionRaised: 800,
    estimatedHarvestDate: 'November 10, 2024',
  },
  {
    id: '301',
    name: 'Golden Wheat',
    type: 'Grain',
    region: 'Asia',
    farmerId: '3',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'High-quality wheat ideal for making flour for bread and chapati. Grown by a cooperative of women farmers.',
    adoptionGoal: 2000,
    adoptionRaised: 950,
    estimatedHarvestDate: 'September 25, 2024',
  },
];

export const getFarmerById = (id: string) => farmers.find(f => f.id === id);
export const getCropsByFarmer = (farmerId: string) => crops.filter(c => c.farmerId === farmerId);
export const getCropById = (id: string) => crops.find(c => c.id === id);

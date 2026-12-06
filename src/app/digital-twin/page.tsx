import DigitalTwinMultiverse from '@/components/sections/digital-twin-multiverse';

export const metadata = {
  title: 'RICE — Farm Land Digital Twin & All-Reality Simulator',
  description:
    'One-page end-to-end digital twin simulation across 6 parallel realities: ideal monsoon, drought, blight, mandi crash, WHR credit, and APEDA export.',
};

export default function DigitalTwinPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F2]">
      <DigitalTwinMultiverse />
    </main>
  );
}

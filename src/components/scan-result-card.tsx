
'use client';

import Image from 'next/image';
import { Calendar, Package, Clock, RotateCcw, BadgeCheck, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { CalculateExpiryDateOutput } from '@/ai/flows/calculate-expiry-date';

const DetailItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value?: string }) => {
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 rounded-lg bg-background/50 p-3">
            <Icon className="h-5 w-5 mt-1 text-primary flex-shrink-0" />
            <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="font-semibold text-foreground">{value}</p>
            </div>
        </div>
    );
};


export default function ScanResultCard({ result, imagePreview, onReset }: ScanResultCardProps) {
  const isExpired = result.status.toLowerCase().includes('expired');

  return (
    <Card className={cn('w-full transition-all', isExpired ? 'border-destructive bg-destructive/5' : 'border-primary/50 bg-primary/5')}>
      <CardHeader className="pt-6">
        <CardTitle className={cn("flex items-center gap-2", isExpired ? "text-destructive" : "text-primary")}>
            {isExpired ? <XCircle /> : <BadgeCheck />}
            {isExpired ? 'Product Expired' : 'Product is Fresh'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="w-full aspect-video rounded-lg overflow-hidden border">
            <Image
                src={imagePreview}
                alt="Scanned product"
                width={400}
                height={225}
                className="object-contain w-full h-full bg-white"
            />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailItem icon={Package} label="Manufacture Date" value={result.manufactureDate} />
            <DetailItem icon={Calendar} label="Expiry Date" value={result.expiryDate} />
            <DetailItem icon={Clock} label="Current Date" value={result.currentDate} />
        </div>
        
        {result.status && (
             <div className={cn("text-center font-semibold p-3 rounded-md", isExpired ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary-foreground')}>
                {result.status}
            </div>
        )}

        {result.message && (
            <div className="mt-4 bg-accent text-accent-foreground/80 p-3 text-sm rounded-md border border-primary/10">
                <strong>AI Note:</strong> {result.message}
            </div>
        )}

      </CardContent>
      <CardFooter>
        <Button onClick={onReset} variant="outline" className="w-full">
            <RotateCcw />
            Scan Another Product
        </Button>
      </CardFooter>
    </Card>
  );
}

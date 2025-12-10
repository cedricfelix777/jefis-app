
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Upload } from "lucide-react";

export default function PublishPage() {
  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Publish a Phone for Sale</CardTitle>
          <CardDescription>
            Fill in the details below to list your phone on Simu Ze2.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="brand">Brand (e.g., Samsung)</Label>
              <Input id="brand" placeholder="Samsung" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="model">Model (e.g., Galaxy S23)</Label>
              <Input id="model" placeholder="Galaxy S23" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="price">Price (TZS)</Label>
              <Input id="price" type="number" placeholder="1800000" />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="storage">Storage (e.g., 256GB)</Label>
                <Input id="storage" placeholder="256GB" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Condition</Label>
              <RadioGroup defaultValue="used" className="flex items-center gap-4 pt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="new" id="r-new" />
                  <Label htmlFor="r-new">New</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="used" id="r-used" />
                  <Label htmlFor="r-used">Used</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="color">Color</Label>
                <Input id="color" placeholder="e.g., Phantom Black" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="location">Your Location</Label>
                <Input id="location" placeholder="Dar es Salaam" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact">Contact Number</Label>
              <Input id="contact" type="tel" placeholder="+255712345678" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Briefly describe the phone's condition, features, etc." />
          </div>

          <div className="grid gap-2">
            <Label>Phone Images</Label>
            <div className="flex items-center gap-4">
                <Button variant="outline"><Camera className="mr-2 h-4 w-4" /> Take Photo</Button>
                <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Upload Image</Button>
            </div>
            <p className="text-xs text-muted-foreground">You can take a photo with your camera or upload from your device.</p>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full md:w-auto ml-auto">Publish Listing</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

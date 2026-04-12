import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  CalendarDays,
  Users,
  Trophy,
  Shield,
  Star,
  Clock,
  PawPrint,
} from "lucide-react";

const lessonTypes = [
  {
    icon: Users,
    title: "Group Lessons",
    description: "Fun, social lessons in small groups. Perfect for beginners and those who enjoy learning with others.",
    price: "From £35",
  },
  {
    icon: Star,
    title: "Private Lessons",
    description: "One-to-one tuition tailored entirely to your goals and pace. Ideal for focused progression.",
    price: "From £55",
  },
  {
    icon: Trophy,
    title: "Jumping Lessons",
    description: "Develop your jumping technique with expert coaching, from poles to courses.",
    price: "From £45",
  },
  {
    icon: Shield,
    title: "Dressage",
    description: "Refine your flatwork and dressage movements with our specialist instructors.",
    price: "From £45",
  },
];

const features = [
  { icon: CalendarDays, title: "Easy Online Booking", description: "Book lessons 24/7 from any device." },
  { icon: Clock, title: "Flexible Scheduling", description: "Morning, afternoon, and weekend slots available." },
  { icon: PawPrint, title: "All Abilities Welcome", description: "Lessons tailored from complete beginners to advanced riders." },
  { icon: Shield, title: "Safe & Insured", description: "BHS-affiliated, fully insured. Your safety is our priority." },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-stone-900 text-white">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center">
          <div className="flex justify-center mb-6">
            <PawPrint className="h-14 w-14 text-emerald-300" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Sherrifs Mountain Stables
          </h1>
          <p className="text-xl sm:text-2xl text-emerald-100 mb-4 max-w-2xl mx-auto">
            Riding lessons for all ages and abilities
          </p>
          <p className="text-stone-300 mb-10 max-w-xl mx-auto">
            Experience the joy of horse riding with our professional, BHS-qualified instructors
            in a safe and welcoming environment.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-emerald-900 hover:bg-stone-100 font-semibold px-8">
                Book a Lesson
              </Button>
            </Link>
            <Link href="/lessons">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                View Schedule
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Lesson Types */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-stone-900 mb-3">Lessons for Every Rider</h2>
            <p className="text-stone-500 max-w-xl mx-auto">
              Whether you&apos;re stepping into the stirrups for the first time or aiming for the showring, we have a lesson for you.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {lessonTypes.map(({ icon: Icon, title, description, price }) => (
              <Card key={title} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mb-2">
                    <Icon className="h-5 w-5 text-emerald-700" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold text-emerald-700">{price}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/lessons">
              <Button size="lg">See All Available Lessons</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Packages Banner */}
      <section className="py-16 bg-emerald-50 border-y border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 mb-2">Save with Lesson Packages</h2>
              <p className="text-stone-600">
                Buy blocks of 5 or 10 lessons at a discounted rate and use them anytime within 12 months.
              </p>
            </div>
            <Link href="/packages">
              <Button size="lg" className="shrink-0">View Packages</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-stone-900 mb-3">Why Choose Us</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="text-center">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-6 w-6 text-emerald-700" />
                </div>
                <h3 className="font-semibold text-stone-900 mb-1">{title}</h3>
                <p className="text-sm text-stone-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-stone-900 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Ride?</h2>
          <p className="text-stone-300 mb-8">
            Create your free account and book your first lesson in under 2 minutes.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white px-10">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}

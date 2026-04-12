import Link from "next/link";
import { PawPrint, Phone, Mail, MapPin } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-bold mb-3">
              <PawPrint className="h-6 w-6" />
              <span>{APP_NAME}</span>
            </div>
            <p className="text-sm text-stone-400">
              A welcoming riding school for riders of all ages and abilities.
              Book your lesson online today.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/lessons" className="hover:text-white transition-colors">Browse Lessons</Link></li>
              <li><Link href="/instructors" className="hover:text-white transition-colors">Our Instructors</Link></li>
              <li><Link href="/horses" className="hover:text-white transition-colors">Our Horses</Link></li>
              <li><Link href="/packages" className="hover:text-white transition-colors">Lesson Packages</Link></li>
              <li><Link href="/register" className="hover:text-white transition-colors">Join Today</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                <span>Contact us to get the number</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span>info@sherrifs.co.uk</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Sherrifs Mountain Stables</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-stone-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-stone-300">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-stone-300">Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

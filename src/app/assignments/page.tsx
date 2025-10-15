
'use client';

import { useState, useEffect } from 'react';
import { getAssignments } from '@/lib/lecture-service';
import { Assignment, UserData } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Loader2, ShieldAlert, PencilRuler } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

function AssignmentCard({ assignment }: { assignment: Assignment }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>{assignment.title}</CardTitle>
                <CardDescription>الفرقة: {assignment.academicYear}</CardDescription>
            </div>
            <Badge variant="secondary">{assignment.assignmentType}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-wrap">{assignment.description}</p>
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground">
          تاريخ النشر: {assignment.createdAt ? format(assignment.createdAt.toDate(), 'yyyy/MM/dd') : 'غير محدد'}
        </p>
      </CardFooter>
    </Card>
  );
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, userData, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // While auth is loading, or if there is no user yet, keep showing the loader.
    if (authLoading || !user) {
      setLoading(true);
      return;
    }

    // If there is no user, redirect to login. This is a failsafe.
    if (!user) {
      router.push('/login');
      return;
    }
    
    // If we have user data, we can proceed.
    if (userData) {
      if (userData.isApproved || userData.isAdmin) {
        const fetchAssignments = async () => {
          setLoading(true);
          try {
            const allAssignments = await getAssignments();
            setAssignments(allAssignments);
          } catch (error) {
            console.error("Failed to fetch assignments:", error);
          } finally {
            setLoading(false);
          }
        };
        fetchAssignments();
      } else {
        // User is not approved, stop loading.
        setLoading(false);
      }
    } else {
      // User is authenticated, but userData is not yet available.
      // This can happen for a brief moment. We just keep showing the loader.
      setLoading(true);
    }
  }, [user, userData, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!userData) {
      // This state can happen briefly while userData is loading.
      // A loader is already shown above, so we can return null or a minimal loader.
      return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      );
  }

  if (!userData.isApproved && !userData.isAdmin) {
    return (
        <div className="container mx-auto px-4 py-12 flex justify-center items-center">
            <Alert variant="destructive" className="max-w-lg text-center">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>الحساب قيد المراجعة</AlertTitle>
                <AlertDescription>
                    حسابك في انتظار الموافقة من قبل المسؤول. لن تتمكن من الوصول إلى التكليفات حتى تتم الموافقة على حسابك.
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  const filteredAssignments = assignments.filter(
    (assignment) => assignment.academicYear === userData.academicYear || userData.isAdmin
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">التكليفات الدراسية</h1>
        <p className="text-lg text-muted-foreground mt-2">
          هنا تجد جميع التكليفات المطلوبة لفرقتك الدراسية.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : filteredAssignments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignments.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} />
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground py-8 flex flex-col items-center gap-4">
            <PencilRuler className="w-16 h-16" />
            <p className="text-xl">لا توجد تكليفات متاحة لفرقتك الدراسية حاليًا.</p>
        </div>
      )}
    </div>
  );
}

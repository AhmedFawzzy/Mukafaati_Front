import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { InteractiveFamilyTree } from "@/components/family-tree/InteractiveFamilyTree";
import { AnimatedFamilyNode } from "@/components/family-tree/AnimatedFamilyNode";
import { calculateTreeLayout } from "@/components/family-tree/calculateTreeLayout";
import { apiService, CreateInvitationDto, handleApiError } from "@/services/api";
import { Button } from "@/components/ui/button";
import InviteMemberModal from "@/components/modals/InviteMemberModal";
import { useToast } from "@/hooks/use-toast";

// Relationship Types
const RelationshipTypes = {
  Parent: 1,
  Child: 2,
  Spouse: 3,
  Sibling: 4,
  Grandparent: 5,
  Grandchild: 6,
  Uncle: 7,
  Aunt: 8,
  Nephew: 9,
  Niece: 10,
  Cousin: 11,
  ParentInLaw: 12
};

// Placeholder image for members without images
const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop";

interface Child {
  id: string;
  name: string;
  image: string | null;
  isMember: boolean;
}

interface Member {
  id: string;
  name: string;
  image: string | null;
  relationToOwner: string;
  relationTypeToOwner: number;
  children: Child[];
}

interface Owner {
  id: string;
  name: string;
  image: string | null;
}

interface FamilyData {
  owner: Owner;
  members: Member[];
}

const FamilyTree = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [familyData, setFamilyData] = useState<FamilyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isFamilyNotFound, setIsFamilyNotFound] = useState(false);

  // Fetch family tree data from API
  const fetchFamilyTree = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await apiService.getFamilyTree();

      // Transform API data to match our interface (handle null images)
      const transformedData: FamilyData = {
        owner: {
          id: data.owner.id,
          name: data.owner.name,
          image: data.owner.image || PLACEHOLDER_IMAGE
        },
        members: data.members.map(member => ({
          id: member.id,
          name: member.name,
          image: member.image || PLACEHOLDER_IMAGE,
          relationToOwner: member.relationToOwner,
          relationTypeToOwner: member.relationTypeToOwner,
          children: member.children.map(child => ({
            id: child.id,
            name: child.name,
            image: child.image || PLACEHOLDER_IMAGE,
            isMember: child.isMember
          }))
        }))
      };

      setFamilyData(transformedData);
      setIsFamilyNotFound(false);
    } catch (err) {
      console.error('Error fetching family tree:', err);

      // Check if the error is "Family not found" (400 Bad Request)
      let errorMessage = 'Failed to load family tree';
      let isNotFound = false;

      if (err instanceof Error) {
        errorMessage = err.message;
        // Check if error message contains "Family not found" (case insensitive)
        if (errorMessage.toLowerCase().includes('family not found')) {
          isNotFound = true;
        }
      }

      // Also check if it's an ApiError with status 400 and "Family not found" message
      if (err && typeof err === 'object' && 'status' in err && err.status === 400) {
        const message = (err as any).message || '';
        if (message.toLowerCase().includes('family not found')) {
          isNotFound = true;
        }
      }

      if (isNotFound) {
        setIsFamilyNotFound(true);
        setError(null);
      } else {
        setError(errorMessage);
        setIsFamilyNotFound(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFamilyTree();
  }, []);

  // Handle create family - navigate to create family page
  const handleCreateFamily = () => {
    navigate('/family/create');
  };

  // Handle invitation submission from invite modal
  const handleInviteSubmit = async (invitationData: CreateInvitationDto) => {
    try {
      console.log('Sending invitation with data:', invitationData);
      console.log('Calling apiService.inviteFamilyMember...');

      await apiService.inviteFamilyMember(invitationData);

      console.log('Invitation sent successfully');

      toast({
        title: "Invitation Sent",
        description: `Invitation has been sent to ${invitationData.invitedEmail}`,
      });

      // Refresh the family tree to show the new member
      await fetchFamilyTree();
    } catch (err) {
      console.error('Error sending invitation:', err);
      console.error('Error details:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        error: err
      });
      toast({
        title: "Error",
        description: handleApiError(err),
        variant: "destructive",
      });
    }
  };

  // Calculate tree layout
  const { nodes, connections } = useMemo(() => {
    if (!familyData) return { nodes: [], connections: [] };
    return calculateTreeLayout(familyData);
  }, [familyData]);

  // SVG dimensions
  const svgWidth = 2400;
  const svgHeight = 1600;

  // Loading state
  if (isLoading) {
    return (
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading family tree...</p>
        </div>
      </div>
    );
  }

  // Family not found state - show create family button
  if (isFamilyNotFound) {
    return (
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-6 max-w-md mx-auto p-8">
          <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary-600 dark:text-primary-400 text-5xl">family_tree</span>
          </div>
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">No Family Found</h2>
            <p className="text-gray-600 dark:text-gray-300">
              You don't have a family yet. Create one to start building your family tree!
            </p>
          </div>
          <Button
            onClick={handleCreateFamily}
            className="bg-primary-600 hover:bg-primary-700 text-white shadow-lg px-8 py-6 text-lg"
            size="lg"
          >
            <span className="material-symbols-outlined mr-2">add</span>
            Create Family
          </Button>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !familyData) {
    return (
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4 max-w-md mx-auto p-6">
          <span className="material-symbols-outlined text-red-500 text-4xl">error</span>
          <p className="text-gray-600 dark:text-gray-300 text-center">{error || "Failed to load family tree"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col">
      {/* Header Section with Add User Button */}
      <div className="flex justify-end items-center p-4">
        <Button
          onClick={() => setIsInviteModalOpen(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white shadow-lg"
        >
          <span className="material-symbols-outlined mr-2">person_add</span>
          Add User to Family
        </Button>
      </div>

      {/* Invite Member Modal */}
      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onInviteSubmit={handleInviteSubmit}
      />

      {/* Interactive Tree Container */}
      <div className="flex-1 w-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-3xl shadow-2xl border-4 border-amber-200 dark:border-amber-800 overflow-hidden">
        <InteractiveFamilyTree width={svgWidth} height={svgHeight}>
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="max-w-none"
            preserveAspectRatio="xMidYMin meet"
          >
            {/* Define gradients, filters, and patterns */}
            <defs>
              {/* Sky gradient */}
              <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#fed7aa" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#dcfce7" stopOpacity="0.1" />
              </linearGradient>

              {/* Branch gradient */}
              <linearGradient id="branchGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#6d28d9" />
              </linearGradient>

              {/* Wood texture pattern */}
              <pattern id="woodTexture" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <rect width="100" height="100" fill="#78350f" opacity="0.03" />
                <path d="M0,50 Q25,45 50,50 T100,50" stroke="#92400e" strokeWidth="1" opacity="0.05" fill="none" />
                <path d="M0,30 Q25,28 50,30 T100,30" stroke="#92400e" strokeWidth="0.5" opacity="0.03" fill="none" />
              </pattern>

              {/* Crown gradient */}
              <linearGradient id="crownGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>

              {/* You gradient */}
              <linearGradient id="youGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>

              {/* Leaf pattern */}
              <g id="leafPattern">
                <ellipse cx="0" cy="0" rx="8" ry="12" fill="#86efac" opacity="0.4" />
                <path d="M0,-12 Q0,0 0,12" stroke="#4ade80" strokeWidth="1" opacity="0.6" />
              </g>

              {/* Shadow filter */}
              <filter id="shadowFilter">
                <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.25" />
              </filter>

              {/* Glow filter */}
              <filter id="glowFilter">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Background rectangle with gradient */}
            <rect width={svgWidth} height={svgHeight} fill="url(#skyGradient)" />

            {/* Decorative leaves scattered */}
            {[...Array(20)].map((_, i) => (
              <motion.use
                key={`leaf-${i}`}
                href="#leafPattern"
                x={Math.random() * svgWidth}
                y={Math.random() * svgHeight}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                  scale: [0.8, 1.2, 0.8],
                  rotate: [0, 360]
                }}
                transition={{
                  duration: 8 + Math.random() * 4,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}

            {/* Tree content - transform to center horizontally */}
            <g transform={`translate(${svgWidth / 2}, 0)`}>
              {/* Main trunk at bottom (subtle) */}
              <rect
                x={-40}
                y={1200}
                width="80"
                height="300"
                fill="url(#woodTexture)"
                rx="15"
                opacity="0.2"
                filter="url(#shadowFilter)"
              />

              {/* Draw connection lines */}
              {connections.map((conn, index) => {
                const fromNode = nodes.find(n => n.id === conn.from);
                const toNode = nodes.find(n => n.id === conn.to);

                if (!fromNode || !toNode || fromNode.x === undefined || toNode.x === undefined) return null;

                const isHighlighted = hoveredNode === conn.from || hoveredNode === conn.to;

                // Different line styles for different connection types
                let stroke = '#a78bfa';
                let strokeWidth = 2.5;
                let strokeDasharray = '';

                if (conn.type === 'spouse') {
                  stroke = '#fb923c';
                  strokeWidth = 3;
                } else if (conn.type === 'sibling') {
                  stroke = '#fbbf24';
                  strokeDasharray = '5,5';
                  strokeWidth = 2;
                } else if (conn.type === 'parent') {
                  stroke = '#8b5cf6';
                  strokeWidth = 3;
                }

                // Parent-child: Organic curved branches
                if (conn.type === 'parent') {
                  const startY = fromNode.y! + 60;
                  const endY = toNode.y! - 60;
                  const controlY = (startY + endY) / 2;
                  const dx = toNode.x - fromNode.x;

                  return (
                    <g key={index}>
                      {/* Branch shadow for depth */}
                      <motion.path
                        d={`M ${fromNode.x} ${startY} 
                            Q ${fromNode.x + dx * 0.3} ${controlY - 20}, 
                              ${fromNode.x + dx * 0.5} ${controlY}
                            Q ${fromNode.x + dx * 0.7} ${controlY + 20}, 
                              ${toNode.x} ${endY}`}
                        stroke="rgba(0,0,0,0.1)"
                        strokeWidth={strokeWidth + 2}
                        fill="none"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.5 }}
                        transition={{ duration: 0.8, delay: index * 0.05 }}
                      />
                      {/* Main branch */}
                      <motion.path
                        d={`M ${fromNode.x} ${startY} 
                            Q ${fromNode.x + dx * 0.3} ${controlY - 20}, 
                              ${fromNode.x + dx * 0.5} ${controlY}
                            Q ${fromNode.x + dx * 0.7} ${controlY + 20}, 
                              ${toNode.x} ${endY}`}
                        stroke={isHighlighted ? '#7c3aed' : stroke}
                        strokeWidth={isHighlighted ? strokeWidth + 1.5 : strokeWidth}
                        fill="none"
                        strokeLinecap="round"
                        filter={isHighlighted ? "url(#glowFilter)" : undefined}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.8, delay: index * 0.05 }}
                      />
                      {/* Branch texture lines */}
                      <motion.path
                        d={`M ${fromNode.x} ${startY} 
                            Q ${fromNode.x + dx * 0.3} ${controlY - 20}, 
                              ${fromNode.x + dx * 0.5} ${controlY}
                            Q ${fromNode.x + dx * 0.7} ${controlY + 20}, 
                              ${toNode.x} ${endY}`}
                        stroke={isHighlighted ? '#a78bfa' : 'rgba(139, 92, 246, 0.3)'}
                        strokeWidth={1}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray="2,4"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.6 }}
                        transition={{ duration: 0.8, delay: index * 0.05 + 0.2 }}
                      />
                    </g>
                  );
                }

                // Spouse connection with heart
                if (conn.type === 'spouse') {
                  const midX = (fromNode.x + toNode.x) / 2;
                  const midY = (fromNode.y! + toNode.y!) / 2;

                  return (
                    <g key={index}>
                      <motion.line
                        x1={fromNode.x + 50}
                        y1={fromNode.y}
                        x2={toNode.x - 50}
                        y2={toNode.y}
                        stroke={isHighlighted ? '#fb7185' : stroke}
                        strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                      />
                      {/* Heart on spouse connection */}
                      <motion.g
                        transform={`translate(${midX}, ${midY})`}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5 + index * 0.05, type: "spring" }}
                      >
                        <circle
                          cx="0"
                          cy="0"
                          r="14"
                          fill="white"
                          stroke="#fb923c"
                          strokeWidth="2.5"
                          filter="url(#shadowFilter)"
                        />
                        <motion.path
                          d="M-5,-2 C-5,-5 -8,-6 -9,-4 C-10,-2 -9,0 -7,2 L0,7 L7,2 C9,0 10,-2 9,-4 C8,-6 5,-5 5,-2 C5,-5 2,-6 1,-4 C0,-2 1,0 3,2 Z"
                          fill="#fb7185"
                          transform="scale(0.6)"
                          animate={{ scale: [0.6, 0.75, 0.6] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        />
                      </motion.g>
                    </g>
                  );
                }

                // Sibling connection: Subtle arc
                if (conn.type === 'sibling') {
                  const midY = fromNode.y! - 30;
                  return (
                    <motion.path
                      key={index}
                      d={`M ${fromNode.x + 40} ${fromNode.y! - 40}
                          Q ${(fromNode.x + toNode.x) / 2} ${midY}
                            ${toNode.x - 40} ${toNode.y! - 40}`}
                      stroke={isHighlighted ? '#fbbf24' : stroke}
                      strokeWidth={isHighlighted ? strokeWidth + 0.5 : strokeWidth}
                      strokeDasharray={strokeDasharray}
                      fill="none"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.6 }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                    />
                  );
                }

                return null;
              })}

              {/* Draw all nodes */}
              {nodes.map(node => (
                node.x !== undefined && node.y !== undefined && (
                  <g key={node.id}>
                    {/* Leaf background for each node */}
                    <motion.ellipse
                      cx={node.x}
                      cy={node.y}
                      rx="70"
                      ry="75"
                      fill="#dcfce7"
                      opacity="0.25"
                      stroke="#86efac"
                      strokeWidth="2"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.25 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                    />
                    <AnimatedFamilyNode
                      id={node.id}
                      name={node.name}
                      image={node.image}
                      relation={node.relation}
                      isOwner={node.isOwner}
                      children={node.children}
                      x={node.x}
                      y={node.y}
                      onHover={setHoveredNode}
                      isHighlighted={hoveredNode === node.id}
                    />
                  </g>
                )
              ))}
            </g>
          </svg>
        </InteractiveFamilyTree>
      </div>
    </div>
  );
};

export default FamilyTree;
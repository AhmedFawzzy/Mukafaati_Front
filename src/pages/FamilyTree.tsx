import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { InteractiveFamilyTree } from "@/components/family-tree/InteractiveFamilyTree";
import { AnimatedFamilyNode } from "@/components/family-tree/AnimatedFamilyNode";
import { calculateTreeLayout } from "@/components/family-tree/calculateTreeLayout";
import { apiService, UserResponse, CreateInvitationDto, handleApiError } from "@/services/api";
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

  // Handle user selection from invite modal
  const handleUserSelect = async (user: UserResponse) => {
    if (!user.email) {
      toast({
        title: "Error",
        description: "User email is required to send invitation",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('Sending invitation to user:', user);
      
      const invitationData: CreateInvitationDto = {
        invitedEmail: user.email,
        invitedRole: 1, // Default family role (1 = Member)
        relationshipType: RelationshipTypes.Sibling, // Default to Sibling relationship
        message: null,
        expirationDays: 7, // Default 7 days expiration
      };

      console.log('Invitation data:', invitationData);
      console.log('Calling apiService.inviteFamilyMember...');
      
      await apiService.inviteFamilyMember(invitationData);
      
      console.log('Invitation sent successfully');
      
      toast({
        title: "Invitation Sent",
        description: `Invitation has been sent to ${user.email}`,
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
  const svgHeight = 1400;

  // Calculate tree bounds to center it
  const treeBounds = useMemo(() => {
    if (nodes.length === 0) {
      return { minX: 0, maxX: 0, minY: 0, maxY: 0, centerX: 0, centerY: 0 };
    }

    const validNodes = nodes.filter(n => n.x !== undefined && n.y !== undefined);
    if (validNodes.length === 0) {
      return { minX: 0, maxX: 0, minY: 0, maxY: 0, centerX: 0, centerY: 0 };
    }

    const xs = validNodes.map(n => n.x!);
    const ys = validNodes.map(n => n.y!);
    
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    
    // Node dimensions: approximately 100px wide, 120px tall (including text)
    const nodeWidth = 100;
    const nodeHeight = 120;
    
    // Calculate bounds including node dimensions
    const actualMinX = minX - nodeWidth / 2;
    const actualMaxX = maxX + nodeWidth / 2;
    const actualMinY = minY - nodeHeight / 2;
    const actualMaxY = maxY + nodeHeight / 2;
    
    // Calculate center of the actual tree bounds
    const centerX = (actualMinX + actualMaxX) / 2;
    const centerY = (actualMinY + actualMaxY) / 2;
    
    return { 
      minX: actualMinX, 
      maxX: actualMaxX, 
      minY: actualMinY, 
      maxY: actualMaxY, 
      centerX, 
      centerY 
    };
  }, [nodes]);

  // Loading state
  if (isLoading) {
  return (
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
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
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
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
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4 max-w-md mx-auto p-6">
          <span className="material-symbols-outlined text-red-500 text-4xl">error</span>
          <p className="text-gray-600 dark:text-gray-300 text-center">{error || "Failed to load family tree"}</p>
                    </div>
                  </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col">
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
        onUserSelect={handleUserSelect}
      />

      {/* Interactive Tree Container */}
      <div className="flex-1 w-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-3xl shadow-2xl border-4 border-primary-200 dark:border-primary-800 overflow-hidden">
        <InteractiveFamilyTree width={svgWidth} height={svgHeight}>
              <svg 
                width={svgWidth} 
                height={svgHeight}
                viewBox={
                  nodes.length > 0 && treeBounds.maxX > treeBounds.minX && treeBounds.maxY > treeBounds.minY
                    ? `${treeBounds.minX - 200} ${treeBounds.minY - 400} ${treeBounds.maxX - treeBounds.minX + 400} ${treeBounds.maxY - treeBounds.minY + 600}`
                    : `0 0 ${svgWidth} ${svgHeight}`
                }
                className="max-w-none"
                preserveAspectRatio="xMidYMid meet"
              >
                {/* Define gradients and filters */}
                <defs>
                  <radialGradient id="glowGradient">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  
                  <linearGradient id="crownGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                  
                  <linearGradient id="youGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  
                  <filter id="shadowFilter">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2"/>
                  </filter>
                </defs>
                
                {/* Tree content - no transform needed as viewBox handles centering */}
                <g>
                  {/* Draw connection lines */}
                  {connections.map((conn, index) => {
                    const fromNode = nodes.find(n => n.id === conn.from);
                    const toNode = nodes.find(n => n.id === conn.to);
                    
                    if (!fromNode || !toNode || fromNode.x === undefined || toNode.x === undefined) return null;
                    
                    const isHighlighted = hoveredNode === conn.from || hoveredNode === conn.to;
                    
                    // Different line styles for different connection types
                    let stroke = '#fcd34d';
                    let strokeWidth = 2;
                    let strokeDasharray = '';
                    
                    if (conn.type === 'spouse') {
                      stroke = '#fb923c';
                      strokeWidth = 3;
                    } else if (conn.type === 'sibling') {
                      stroke = '#fbbf24';
                      strokeDasharray = '5,5';
                      strokeWidth = 1.5;
                    }
                    
                    // Draw curved path for parent-child connections
                    if (conn.type === 'parent') {
                      const midY = (fromNode.y! + toNode.y!) / 2;
                      return (
                        <motion.path
                          key={index}
                          d={`M ${fromNode.x} ${fromNode.y! + 50} 
                              L ${fromNode.x} ${midY}
                              L ${toNode.x} ${midY}
                              L ${toNode.x} ${toNode.y! - 50}`}
                          stroke={isHighlighted ? '#f59e0b' : stroke}
                          strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
                          fill="none"
                          strokeDasharray={strokeDasharray}
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.8, delay: index * 0.05 }}
                        />
                      );
                    }
                    
                    // Spouse connection with heart
                    if (conn.type === 'spouse') {
                      const midX = (fromNode.x + toNode.x) / 2;
                      const midY = (fromNode.y! + toNode.y!) / 2;
                      
                      return (
                        <g key={index}>
                          <motion.line
                            x1={fromNode.x}
                            y1={fromNode.y}
                            x2={toNode.x}
                            y2={toNode.y}
                            stroke={isHighlighted ? '#fb7185' : stroke}
                            strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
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
                              r="10"
                              fill="white"
                              stroke="#fb923c"
                              strokeWidth="2"
                            />
                            <motion.path
                              d="M-4,-2 C-4,-4 -6,-5 -7,-4 C-8,-3 -8,-1 -6,1 L0,5 L6,1 C8,-1 8,-3 7,-4 C6,-5 4,-4 4,-2 C4,-4 2,-5 1,-4 C0,-3 0,-1 -2,1 Z"
                              fill="#fb7185"
                              transform="scale(0.7)"
                              animate={{ scale: [0.7, 0.85, 0.7] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          </motion.g>
                        </g>
                      );
                    }
                    
                    // Straight line for sibling connections
                    return (
                      <motion.line
                        key={index}
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={isHighlighted ? '#f59e0b' : stroke}
                        strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
                        strokeDasharray={strokeDasharray}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                      />
                    );
                  })}
                  
                  {/* Draw all nodes */}
                  {nodes.map(node => (
                    node.x !== undefined && node.y !== undefined && (
                      <AnimatedFamilyNode
                        key={node.id}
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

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

interface Child {
  id: string;
  name: string;
  image: string;
  isMember: boolean;
}

interface Member {
  id: string;
  name: string;
  image: string;
  relationToOwner: string;
  relationTypeToOwner: number;
  children: Child[];
}

interface Owner {
  id: string;
  name: string;
  image: string;
}

interface FamilyData {
  owner: Owner;
  members: Member[];
}

interface TreeNode {
  id: string;
  name: string;
  image: string;
  relation?: string;
  isOwner?: boolean;
  children: Child[];
  member?: Member;
  x?: number;
  y?: number;
  parentId?: string;
  spouseParentId?: string;
}

interface TreeConnection {
  from: string;
  to: string;
  type: 'parent' | 'spouse' | 'sibling';
}

interface GenerationRow {
  label: string;
  nodes: TreeNode[];
  y: number;
}

export function calculateTreeLayout(data: FamilyData): { nodes: TreeNode[]; connections: TreeConnection[]; generations: GenerationRow[] } {
  const NODE_SPACING_X = 180;
  const NODE_SPACING_Y = 220;
  const START_Y = 100;
  
  const allNodes: TreeNode[] = [];
  const connections: TreeConnection[] = [];
  const generations: GenerationRow[] = [];
  
  // Generation 1: Grandparents
  const grandparents = data.members.filter(m => m.relationTypeToOwner === RelationshipTypes.Grandparent);
  if (grandparents.length > 0) {
    const genY = START_Y;
    const startX = -(grandparents.length - 1) * NODE_SPACING_X / 2;
    
    const nodes = grandparents.map((m, i) => ({
      id: m.id,
      name: m.name,
      image: m.image,
      relation: m.relationToOwner,
      children: m.children,
      member: m,
      x: startX + i * NODE_SPACING_X,
      y: genY
    }));
    
    allNodes.push(...nodes);
    generations.push({ label: 'Grandparents', nodes, y: genY });
  }
  
  // Generation 2: Parents, Uncles/Aunts
  const parents = data.members.filter(m => 
    m.relationTypeToOwner === RelationshipTypes.Parent ||
    m.relationTypeToOwner === RelationshipTypes.ParentInLaw
  );
  const unclesAunts = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Uncle ||
    m.relationTypeToOwner === RelationshipTypes.Aunt
  );
  
  const generation2 = [...parents, ...unclesAunts];
  if (generation2.length > 0) {
    const genY = START_Y + NODE_SPACING_Y;
    const startX = -(generation2.length - 1) * NODE_SPACING_X / 2;
    
    const nodes = generation2.map((m, i) => ({
      id: m.id,
      name: m.name,
      image: m.image,
      relation: m.relationToOwner,
      children: m.children,
      member: m,
      x: startX + i * NODE_SPACING_X,
      y: genY
    }));
    
    allNodes.push(...nodes);
    generations.push({ label: 'Parents Generation', nodes, y: genY });
    
    // Add connections from grandparents to parents
    grandparents.forEach(gp => {
      parents.forEach(p => {
        connections.push({ from: gp.id, to: p.id, type: 'parent' });
      });
    });
  }
  
  // Generation 3: Owner, Siblings, Spouses, Cousins
  const siblings = data.members.filter(m => m.relationTypeToOwner === RelationshipTypes.Sibling);
  const spouses = data.members.filter(m => m.relationTypeToOwner === RelationshipTypes.Spouse);
  const directCousins = data.members.filter(m => m.relationTypeToOwner === RelationshipTypes.Cousin);
  
  // Get cousins from uncles/aunts children
  const cousinsFromUnclesAunts: TreeNode[] = [];
  unclesAunts.forEach(ua => {
    ua.children.forEach(child => {
      cousinsFromUnclesAunts.push({
        id: child.id,
        name: child.name,
        image: child.image,
        relation: 'Cousin',
        children: [],
        member: undefined
      });
    });
  });
  
  // Collect all children from all spouses
  const ownerChildren = spouses.reduce((acc, s) => [...acc, ...s.children], [] as Child[]);
  
  // Build generation 3 with strategic positioning:
  // Siblings on the left, then Owner in center, then Spouses on the right, then cousins
  const generation3Nodes: TreeNode[] = [
    ...siblings.map(s => ({ ...s, member: s })),
    {
      id: data.owner.id,
      name: data.owner.name,
      image: data.owner.image,
      isOwner: true,
      children: ownerChildren
    },
    ...spouses.map(s => ({ 
      ...s, 
      children: [], // Don't duplicate children on spouse nodes
      member: s 
    })),
    ...directCousins.map(c => ({ ...c, member: c })),
    ...cousinsFromUnclesAunts
  ];
  
  if (generation3Nodes.length > 0) {
    const genY = START_Y + NODE_SPACING_Y * 2;
    const startX = -(generation3Nodes.length - 1) * NODE_SPACING_X / 2;
    
    const nodes = generation3Nodes.map((n, i) => ({
      ...n,
      x: startX + i * NODE_SPACING_X,
      y: genY
    }));
    
    allNodes.push(...nodes);
    generations.push({ label: 'Your Generation', nodes, y: genY });
    
    // Add connections from parents to owner generation
    parents.forEach(p => {
      const ownerNode = nodes.find(n => n.isOwner);
      if (ownerNode) {
        connections.push({ from: p.id, to: ownerNode.id, type: 'parent' });
      }
      siblings.forEach(s => {
        connections.push({ from: p.id, to: s.id, type: 'parent' });
      });
    });
    
    // Add spouse connections (support multiple spouses)
    const ownerNode = nodes.find(n => n.isOwner);
    spouses.forEach(s => {
      if (ownerNode) {
        connections.push({ from: ownerNode.id, to: s.id, type: 'spouse' });
      }
    });
    
    // Add sibling connections
    for (let i = 0; i < siblings.length; i++) {
      for (let j = i + 1; j < siblings.length; j++) {
        connections.push({ from: siblings[i].id, to: siblings[j].id, type: 'sibling' });
      }
    }
  }
  
  // Generation 4: All children (but check if they are members first)
  const generation4Members = data.members.filter(m => 
    m.relationTypeToOwner === RelationshipTypes.Child ||
    m.relationTypeToOwner === RelationshipTypes.Grandchild ||
    m.relationTypeToOwner === RelationshipTypes.Nephew ||
    m.relationTypeToOwner === RelationshipTypes.Niece
  );
  
  const allChildrenNodes: TreeNode[] = [];
  
  // Collect all unique children and track which spouse they belong to
  const childrenMap = new Map<string, Child & { parentId: string; relation: string; spouseParentId?: string }>();
  
  // First, collect children from spouses (to know which spouse is the parent)
  spouses.forEach(spouse => {
    spouse.children.forEach(child => {
      if (!childrenMap.has(child.id)) {
        childrenMap.set(child.id, {
          ...child,
          parentId: data.owner.id, // Owner is the parent
          spouseParentId: spouse.id, // Track which spouse
          relation: 'Your Child'
        });
      }
    });
  });
  
  // Then collect children from other nodes
  allNodes.forEach(node => {
    if (node.children.length > 0 && !node.isOwner && node.member?.relationTypeToOwner !== RelationshipTypes.Spouse) {
      node.children.forEach(child => {
        if (!childrenMap.has(child.id)) {
          let relation = 'Child';
          if (node.isOwner) {
            relation = 'Your Child';
          } else if (node.member?.relationTypeToOwner === RelationshipTypes.Sibling) {
            relation = 'Niece/Nephew';
          }
          
          // Skip uncle/aunt children as they're already shown as cousins
          if (node.member?.relationTypeToOwner !== RelationshipTypes.Uncle && 
              node.member?.relationTypeToOwner !== RelationshipTypes.Aunt) {
            childrenMap.set(child.id, {
              ...child,
              parentId: node.id,
              relation
            });
          }
        }
      });
    }
  });
  
  const childrenArray = Array.from(childrenMap.values());
  
  if (childrenArray.length > 0 || generation4Members.length > 0) {
    const genY = START_Y + NODE_SPACING_Y * 3;
    
    // Combine children from arrays and direct members
    const allGen4: Array<TreeNode & { parentId?: string }> = [];
    
    // Add children from children arrays
    childrenArray.forEach((child) => {
      // Check if this child is also a member (they might have their own children)
      const memberVersion = generation4Members.find(m => m.id === child.id);
      
      allGen4.push({
        id: child.id,
        name: child.name,
        image: child.image,
        relation: child.relation,
        children: memberVersion?.children || [],
        member: memberVersion,
        parentId: child.parentId,
        spouseParentId: child.spouseParentId
      });
    });
    
    // Add any generation 4 members not already included
    generation4Members.forEach(m => {
      if (!allGen4.find(c => c.id === m.id)) {
        allGen4.push({
          id: m.id,
          name: m.name,
          image: m.image,
          relation: m.relationToOwner,
          children: m.children,
          member: m
        });
      }
    });
    
    const startX = -(allGen4.length - 1) * NODE_SPACING_X / 2;
    
    allGen4.forEach((child, i) => {
      const childNode: TreeNode = {
        id: child.id,
        name: child.name,
        image: child.image,
        relation: child.relation,
        children: child.children,
        member: child.member,
        x: startX + i * NODE_SPACING_X,
        y: genY
      };
      
      allChildrenNodes.push(childNode);
      allNodes.push(childNode);
      
      // Add connection from parent to child
      if (child.parentId) {
        connections.push({ from: child.parentId, to: child.id, type: 'parent' });
      }
      
      // Add connection from spouse parent to child (if applicable)
      if (child.spouseParentId) {
        connections.push({ from: child.spouseParentId, to: child.id, type: 'parent' });
      }
    });
    
    generations.push({ label: 'Children Generation', nodes: allChildrenNodes, y: genY });
  }
  
  // Generation 5: Grandchildren
  const grandchildrenNodes: TreeNode[] = [];
  const grandchildrenMap = new Map<string, Child & { parentId: string }>();
  
  // Collect grandchildren from generation 4
  allChildrenNodes.forEach(childNode => {
    if (childNode.children.length > 0) {
      childNode.children.forEach(grandchild => {
        if (!grandchildrenMap.has(grandchild.id)) {
          grandchildrenMap.set(grandchild.id, {
            ...grandchild,
            parentId: childNode.id
          });
        }
      });
    }
  });
  
  const grandchildrenArray = Array.from(grandchildrenMap.values());
  
  if (grandchildrenArray.length > 0) {
    const genY = START_Y + NODE_SPACING_Y * 4;
    const startX = -(grandchildrenArray.length - 1) * NODE_SPACING_X / 2;
    
    grandchildrenArray.forEach((grandchild, i) => {
      const grandchildNode: TreeNode = {
        id: grandchild.id,
        name: grandchild.name,
        image: grandchild.image,
        relation: 'Grandchild',
        children: [],
        x: startX + i * NODE_SPACING_X,
        y: genY
      };
      
      grandchildrenNodes.push(grandchildNode);
      allNodes.push(grandchildNode);
      
      // Add connection from parent to grandchild
      connections.push({ from: grandchild.parentId, to: grandchild.id, type: 'parent' });
    });
    
    generations.push({ label: 'Grandchildren Generation', nodes: grandchildrenNodes, y: genY });
  }
  
  return { nodes: allNodes, connections, generations };
}


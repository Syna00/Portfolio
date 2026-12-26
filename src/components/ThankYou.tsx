const art = `##### #   #  ###  #   # #  # 
  #   #   # #   # ##  # # #  
  #   ##### ##### # # # ##   
  #   #   # #   # #  ## # #  
  #   #   # #   # #   # #  # 

      #   #  ###  #   #      
       # #  #   # #   #      
        #   #   # #   #      
        #   #   # #   #      
        #    ###   ###       `;

export default function ThankYou() {
  return <pre className="thanks" role="img" aria-label="Thank you">{art}</pre>;
}

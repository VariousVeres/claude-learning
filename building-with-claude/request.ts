import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

async function main() {
    let response = await client.messages.create({
        model: "claude-haiku-5-5",
        max_tokens: 1000,   
        output_config:{effort: "low"},      
        messages: [
            { role: "user", 
              content:  "Hey boy hey girl - recognize this? &%$" }
            ],
      }); 
        
      console.log("--FULL RESPONSE--");
      console.log(JSON.stringify(response, null, 2));
      console.log("--RESPONSE CONTENT--");
      console.log("Response ass array ",JSON.stringify(response.content, null, 2));
      console.log("\n---------\n");
      console.log("Response model: " +response.model);      
      console.log("Response stop reason: " +response.stop_reason);
      console.log("Response role: " +response.role);
      console.log("Input tokens: " +response.usage.input_tokens);
      console.log("Output tokens: " +response.usage.output_tokens); 


      

       
  
    let answer= "";
        for (const b of response.content)  {
          if(b.type==="text") {
          answer+=b.text;
          }  
        }
    console.log(answer);    

}

main(); 
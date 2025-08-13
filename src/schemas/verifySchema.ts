import {z} from "zod"

const verifySchema = z.object({
    code: z.string().min(6,{message : "Code Must be 6 digit"})
})
export default verifySchema